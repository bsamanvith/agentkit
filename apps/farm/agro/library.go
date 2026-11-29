package agro

import (
	"cmp"
	"compress/gzip"
	"embed"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"math"
	"slices"
	"strings"
	"sync"
	"time"
)

// ErrUnknown is a soil or crop the library does not have.
var ErrUnknown = errors.New("agro: unknown")

// ErrInvalid is an input that breaks a rule of this package: a range the
// wrong way round, a profile naming an unknown soil, a bad date.
var ErrInvalid = errors.New("agro: invalid")

// Texture is a soil texture class, from the coarsest to the finest.
type Texture string

// The texture classes.
const (
	Sand      Texture = "sand"
	LoamySand Texture = "loamy_sand"
	SandyLoam Texture = "sandy_loam"
	Loam      Texture = "loam"
	SiltLoam  Texture = "silt_loam"
	ClayLoam  Texture = "clay_loam"
	Clay      Texture = "clay"
)

// Textures lists the texture classes, coarsest first.
func Textures() []Texture {
	return []Texture{Sand, LoamySand, SandyLoam, Loam, SiltLoam, ClayLoam, Clay}
}

// Range is a low and a high value, low first.
type Range [2]float64

// Mid returns the middle of the range.
func (r Range) Mid() float64 { return (r[0] + r[1]) / 2 }

// Contains reports whether v is in the range, ends included.
func (r Range) Contains(v float64) bool { return r[0] <= v && v <= r[1] }

// Soil is a soil type as farmers and soil surveys name it.
type Soil struct {
	ID    string            `json:"id"`
	Name  string            `json:"name"`
	Names map[string]string `json:"names,omitempty"` // by language code: hi, te, ...
	// Signs say how a farmer recognises it.
	Signs        string  `json:"signs"`
	Texture      Texture `json:"texture"`
	PH           Range   `json:"ph"`
	WaterHolding string  `json:"water_holding"` // very_low, low, medium, high, very_high
	Drainage     string  `json:"drainage"`      // very_poor, poor, moderate, good, excessive
	Fertility    string  `json:"fertility"`
	Found        string  `json:"found"`
	Suits        string  `json:"suits"`
	Salty        bool    `json:"salty,omitempty"`
}

// DrainsPoorly reports whether water stands on the soil after heavy rain.
func (s Soil) DrainsPoorly() bool { return s.Drainage == "poor" || s.Drainage == "very_poor" }

// Tolerances a crop may have.
const (
	TolerateWaterlogging = "waterlogging"
	TolerateFrost        = "frost"
	TolerateDrought      = "drought"
	TolerateSalinity     = "salinity"
)

// Crop is what a crop needs and how it is grown.
type Crop struct {
	ID    string            `json:"id"`
	Name  string            `json:"name"`
	Names map[string]string `json:"names,omitempty"`
	// Species is the botanical name; Common are other names it goes by
	// (the experimental tier's, from ECOCROP, in many languages).
	Species   string   `json:"species,omitempty"`
	Common    []string `json:"common,omitempty"`
	Family    string   `json:"family"` // botanical, for rotation
	Kind      string   `json:"kind"`   // cereal, millet, pulse, oilseed, ...
	Perennial bool     `json:"perennial"`
	// Days runs from sowing or planting to the (first) harvest.
	Days Range `json:"days"`
	// TempOpt and TempAbs are the monthly mean temperatures, in °C, it
	// grows best in and survives in.
	TempOpt Range `json:"temp_opt"`
	TempAbs Range `json:"temp_abs"`
	// WaterMM is the water it needs over its season (a perennial: over a
	// year), from rain and irrigation, in millimetres.
	WaterMM   Range     `json:"water_mm"`
	PH        Range     `json:"ph"`
	Textures  []Texture `json:"textures"`
	Tolerates []string  `json:"tolerates,omitempty"`
	// RowCM and PlantCM are the usual spacing between rows and between
	// plants in a row.
	RowCM   float64 `json:"row_cm"`
	PlantCM float64 `json:"plant_cm"`
	// Seasons are the Indian seasons it is sown in: kharif, rabi, zaid.
	Seasons []string `json:"seasons"`
	GrownIn []string `json:"grown_in"`
	// ClimateAnalog marks a crop new to India, suggested because the
	// climate where it is grown matches.
	ClimateAnalog bool `json:"climate_analog"`
	// Tall crops shade the ones beside them.
	Tall bool `json:"tall"`
	// HeightM is a grown crop's usual height (a tree's at maturity), in
	// metres: how far its shadow reaches.
	HeightM float64 `json:"height_m"`
	// Intercrops are crops it is known to grow well with.
	Intercrops []string `json:"intercrops,omitempty"`
	// Light is how much sun it wants: LightFull (the default), LightPart
	// (does well in part shade, as under trees) or LightShade (needs shade
	// in the Indian sun).
	Light string `json:"light,omitempty"`
	// DayLength is how day length sets its flowering: DayShort (flowers
	// as days shorten), DayLong (as they lengthen; onion bulbs) or
	// DayNeutral (the default).
	DayLength string `json:"day_length,omitempty"`
	// Windows are the local sowing windows of a place (a region pack's
	// overlay sets them; the base library has none): a sowing outside
	// every window that applies to the plot's water is marked down a
	// little and says so.
	Windows []SowWindow `json:"windows,omitempty"`
	// Varieties are named varieties and hybrids of the crop, each with the
	// document that lists it. A region pack's overlay replaces the list
	// with the ones recommended there.
	Varieties []Variety `json:"varieties,omitempty"`
	// Experimental marks a plant of the wide tier ([Wide]): known only by
	// its climate and soil ranges, with no Indian season, spacing, dose
	// or local trial behind it. It is never suggested unless asked for.
	Experimental bool `json:"experimental,omitempty"`
	// Grown says how widely an experimental plant is farmed: GrownLarge,
	// GrownSmall, GrownWild (gathered, not farmed) or unknown.
	Grown string `json:"grown,omitempty"`
	// Invasive marks an experimental plant recorded as invasive in India
	// (data/ecocrop/griis-india-invasive.txt): never offered, and found
	// only by name, with a warning.
	Invasive bool `json:"invasive,omitempty"`
	// Zones are the climate zones ECOCROP knows the plant from (ZoneSteppe,
	// ...); empty when it does not say.
	Zones []string `json:"zones,omitempty"`
	// Off marks a crop a region pack switched off where it applies: it
	// stays known, so a plan that has it still works, but it is not
	// recommended there unless asked for by name.
	Off bool `json:"off,omitempty"`
}

// SowWindow is a local sowing window: from and to as MM-DD (to may be in
// the next year, as 11-15 to 01-15), for one season and, when Water is
// set, for rainfed or irrigated plots only.
type SowWindow struct {
	Season string `json:"season"`
	// Water is "rainfed", "irrigated" or empty for both.
	Water string `json:"water,omitempty"`
	From  string `json:"from"`
	To    string `json:"to"`
	// Source names where the window was read.
	Source string `json:"source"`
}

// Contains reports whether a sowing on t is inside the window.
func (w SowWindow) Contains(t time.Time) bool {
	md := t.Format("01-02")
	if w.From <= w.To {
		return w.From <= md && md <= w.To
	}
	return md >= w.From || md <= w.To
}

// Applies reports whether the window is for a plot watered that way.
func (w SowWindow) Applies(rainfed bool) bool {
	switch w.Water {
	case WaterRainfedWindow:
		return rainfed
	case WaterIrrigatedWindow:
		return !rainfed
	}
	return true
}

// The waters a sowing window can be for.
const (
	WaterRainfedWindow   = "rainfed"
	WaterIrrigatedWindow = "irrigated"
)

// How much sun a crop wants.
const (
	LightFull  = "full"
	LightPart  = "part"
	LightShade = "shade"
)

// How day length sets a crop's flowering.
const (
	DayNeutral = "neutral"
	DayShort   = "short"
	DayLong    = "long"
)

// LightNeed returns c.Light, LightFull when not given.
func (c Crop) LightNeed() string { return cmp.Or(c.Light, LightFull) }

// DayHabit returns c.DayLength, DayNeutral when not given.
func (c Crop) DayHabit() string { return cmp.Or(c.DayLength, DayNeutral) }

// Tree reports whether the crop is a tree or tree-like perennial grown at
// wide spacing (2 m or more between rows): planted as trees, not sown.
func (c Crop) Tree() bool { return c.Perennial && c.RowCM >= 200 }

// Tolerant reports whether the crop tolerates t (TolerateFrost, ...).
func (c Crop) Tolerant(t string) bool { return slices.Contains(c.Tolerates, t) }

// Suits reports whether the crop grows on the texture.
func (c Crop) Suits(t Texture) bool { return slices.Contains(c.Textures, t) }

// NameIn returns the crop's name in a language (a code like "te"), else its
// English name.
func (c Crop) NameIn(lang string) string {
	if n := c.Names[lang]; n != "" {
		return n
	}
	return c.Name
}

// Library is the soils and crops the rules know. It is read-only and safe
// for concurrent use.
type Library struct {
	SoilsSource string
	CropsSource string
	soils       []Soil
	crops       []Crop
}

//go:embed data/soils.json data/crops.json data/wide.json.gz
var data embed.FS

// Wide returns the experimental tier: the food, fodder, medicinal and
// material plants of FAO's ECOCROP database that are not in the library
// (data/ecocrop/build.py makes it), with the library's soils. Every crop
// in it is Experimental. It is read once and shared.
var Wide = sync.OnceValues(func() (*Library, error) {
	soils, err := data.ReadFile("data/soils.json")
	if err != nil {
		return nil, err
	}
	f, err := data.Open("data/wide.json.gz")
	if err != nil {
		return nil, err
	}
	defer f.Close()
	z, err := gzip.NewReader(f)
	if err != nil {
		return nil, err
	}
	crops, err := io.ReadAll(z)
	if err != nil {
		return nil, err
	}
	l, err := Load(soils, crops)
	if err != nil {
		return nil, err
	}
	for i := range l.crops {
		c := &l.crops[i]
		if !c.Experimental {
			return nil, fmt.Errorf("%w: wide tier: crop %s is not marked experimental", ErrInvalid, c.ID)
		}
		c.WaterMM = seasonWater(*c)
	}
	return l, nil
})

// seasonWater turns ECOCROP's rainfall range into the water a crop needs
// over its season, the range the recommender wants. ECOCROP gives the
// yearly rainfall of the places a plant grows well (lettuce: 1,100 to
// 1,400 mm), which for a crop of two months is several times what it
// drinks (FAO-56 puts lettuce near 250 mm). An annual's share is its
// days over the year's; a perennial's season is the year already.
func seasonWater(c Crop) Range {
	if c.Perennial {
		return c.WaterMM
	}
	f := min(1, c.Days.Mid()/365)
	return Range{math.Round(c.WaterMM[0] * f), math.Round(c.WaterMM[1] * f)}
}

// Variety is a named variety or hybrid of a crop.
type Variety struct {
	Name string `json:"name"`
	// Hybrid marks an F1 hybrid: its seed is bought each season.
	Hybrid bool `json:"hybrid,omitempty"`
	// For says what the document recommends it for, when it does: "export",
	// "plains", "wilt resistant", "short duration".
	For string `json:"for,omitempty"`
	// Ref is the document that lists it: a source id of the file it is
	// in, and where in the document.
	Ref VarietyRef `json:"ref"`
}

// VarietyRef names the document a variety was read from.
type VarietyRef struct {
	Source string `json:"source"`
	Where  string `json:"where"`
}

// How widely an experimental plant is farmed.
const (
	GrownLarge = "large"
	GrownSmall = "small"
	GrownWild  = "wild"
)

// FoodKinds are the kinds of plant grown to eat.
func FoodKinds() []string { return []string{"cereal", "pulse", "root", "vegetable", "fruit"} }

// Matches reports whether the crop goes by the name: a part of its id,
// name, species, a common name or a name in any language, in any case.
func (c Crop) Matches(name string) bool {
	q := strings.ToLower(strings.TrimSpace(name))
	if q == "" {
		return true
	}
	has := func(s string) bool { return strings.Contains(strings.ToLower(s), q) }
	if has(c.ID) || has(strings.ReplaceAll(c.ID, "_", " ")) || has(c.Name) || has(c.Species) {
		return true
	}
	for _, n := range c.Common {
		if has(n) {
			return true
		}
	}
	for _, n := range c.Names {
		if has(n) {
			return true
		}
	}
	return false
}

// Default returns the library built into the app: about a dozen Indian
// soil types and the crops of data/crops.json.
func Default() (*Library, error) {
	soils, crops, err := DefaultJSON()
	if err != nil {
		return nil, err
	}
	return Load(soils, crops)
}

// DefaultJSON returns the JSON [Default] is built from, the soil list and
// the crop list, for a region pack to lay its overlays on.
func DefaultJSON() (soils, crops []byte, err error) {
	if soils, err = data.ReadFile("data/soils.json"); err != nil {
		return nil, nil, err
	}
	if crops, err = data.ReadFile("data/crops.json"); err != nil {
		return nil, nil, err
	}
	return soils, crops, nil
}

// Load builds a library from the JSON of a soil list ({"source", "soils"})
// and a crop list ({"source", "crops"}), and checks it: unique ids, ranges
// low first, known textures and tolerances, intercrops that are in the
// library and name each other.
func Load(soilsJSON, cropsJSON []byte) (*Library, error) {
	var s struct {
		Source string `json:"source"`
		Soils  []Soil `json:"soils"`
	}
	var c struct {
		Source string `json:"source"`
		Crops  []Crop `json:"crops"`
	}
	if err := json.Unmarshal(soilsJSON, &s); err != nil {
		return nil, fmt.Errorf("%w: soils: %w", ErrInvalid, err)
	}
	if err := json.Unmarshal(cropsJSON, &c); err != nil {
		return nil, fmt.Errorf("%w: crops: %w", ErrInvalid, err)
	}
	l := &Library{SoilsSource: s.Source, CropsSource: c.Source, soils: s.Soils, crops: c.Crops}
	if err := l.check(); err != nil {
		return nil, err
	}
	return l, nil
}

func (l *Library) check() error {
	var errs []error
	bad := func(format string, a ...any) {
		errs = append(errs, fmt.Errorf("%w: "+format, append([]any{ErrInvalid}, a...)...))
	}
	ordered := func(what, id string, r Range) {
		if r[0] > r[1] {
			bad("%s %s: range %v is the wrong way round", id, what, r)
		}
	}
	seen := map[string]bool{}
	for _, s := range l.soils {
		if s.ID == "" || seen["soil:"+s.ID] {
			bad("soil %q: empty or repeated id", s.ID)
		}
		seen["soil:"+s.ID] = true
		ordered("ph", s.ID, s.PH)
		if !slices.Contains(Textures(), s.Texture) {
			bad("soil %s: texture %q", s.ID, s.Texture)
		}
	}
	for _, c := range l.crops {
		if c.ID == "" || seen[c.ID] {
			bad("crop %q: empty or repeated id", c.ID)
		}
		seen[c.ID] = true
		for what, r := range map[string]Range{"days": c.Days, "temp_opt": c.TempOpt, "temp_abs": c.TempAbs, "water_mm": c.WaterMM, "ph": c.PH} {
			ordered(what, c.ID, r)
		}
		if c.TempOpt[0] < c.TempAbs[0] || c.TempOpt[1] > c.TempAbs[1] {
			bad("crop %s: temp_opt %v is not inside temp_abs %v", c.ID, c.TempOpt, c.TempAbs)
		}
		if c.Days[0] <= 0 || !c.Experimental && (c.RowCM <= 0 || c.PlantCM <= 0) {
			bad("crop %s: days and spacing must be positive", c.ID)
		}
		if !c.Experimental && !(c.HeightM > 0 && c.HeightM <= 40) {
			bad("crop %s: height_m %v must be above 0 and at most 40", c.ID, c.HeightM)
		}
		if len(c.Textures) == 0 {
			bad("crop %s: no textures", c.ID)
		}
		for _, t := range c.Textures {
			if !slices.Contains(Textures(), t) {
				bad("crop %s: texture %q", c.ID, t)
			}
		}
		for _, t := range c.Tolerates {
			if !slices.Contains([]string{TolerateWaterlogging, TolerateFrost, TolerateDrought, TolerateSalinity}, t) {
				bad("crop %s: tolerance %q", c.ID, t)
			}
		}
		if c.Light != "" && !slices.Contains([]string{LightFull, LightPart, LightShade}, c.Light) {
			bad("crop %s: light %q", c.ID, c.Light)
		}
		if c.DayLength != "" && !slices.Contains([]string{DayNeutral, DayShort, DayLong}, c.DayLength) {
			bad("crop %s: day_length %q", c.ID, c.DayLength)
		}
		for _, s := range c.Seasons {
			if !slices.Contains([]string{Kharif, Rabi, Zaid}, s) {
				bad("crop %s: season %q", c.ID, s)
			}
		}
		names := map[string]bool{}
		for _, v := range c.Varieties {
			if v.Name == "" || names[v.Name] {
				bad("crop %s: variety %q: empty or repeated name", c.ID, v.Name)
			}
			names[v.Name] = true
			if v.Ref.Source == "" || v.Ref.Where == "" {
				bad("crop %s: variety %s: needs its source and where in it", c.ID, v.Name)
			}
		}
		for _, w := range c.Windows {
			if !slices.Contains([]string{Kharif, Rabi, Zaid}, w.Season) {
				bad("crop %s: window season %q", c.ID, w.Season)
			}
			if !slices.Contains([]string{"", WaterRainfedWindow, WaterIrrigatedWindow}, w.Water) {
				bad("crop %s: window water %q", c.ID, w.Water)
			}
			for _, d := range []string{w.From, w.To} {
				if _, err := time.Parse("01-02", d); err != nil || len(d) != 5 {
					bad("crop %s: window day %q: want MM-DD", c.ID, d)
				}
			}
			if w.Source == "" {
				bad("crop %s: window %s to %s: needs its source", c.ID, w.From, w.To)
			}
		}
	}
	for _, c := range l.crops {
		for _, o := range c.Intercrops {
			other, err := l.Crop(o)
			switch {
			case err != nil:
				bad("crop %s: intercrop %q is not in the library", c.ID, o)
			case !slices.Contains(other.Intercrops, c.ID):
				bad("crop %s: intercrop %s does not name it back", c.ID, o)
			}
		}
	}
	slices.SortFunc(l.soils, func(a, b Soil) int { return strings.Compare(a.ID, b.ID) })
	slices.SortFunc(l.crops, func(a, b Crop) int { return strings.Compare(a.ID, b.ID) })
	return errors.Join(errs...)
}

// Soils returns the soils, by id.
func (l *Library) Soils() []Soil { return slices.Clone(l.soils) }

// Crops returns the crops, by id.
func (l *Library) Crops() []Crop { return slices.Clone(l.crops) }

// Soil returns the soil with the id, or ErrUnknown.
func (l *Library) Soil(id string) (Soil, error) {
	i, ok := slices.BinarySearchFunc(l.soils, id, func(s Soil, id string) int { return strings.Compare(s.ID, id) })
	if !ok {
		ids := make([]string, len(l.soils))
		for i, s := range l.soils {
			ids[i] = s.ID
		}
		return Soil{}, fmt.Errorf("%w: soil %q (the soils are %s)", ErrUnknown, id, strings.Join(ids, ", "))
	}
	return l.soils[i], nil
}

// Crop returns the crop with the id, or ErrUnknown.
func (l *Library) Crop(id string) (Crop, error) {
	for _, c := range l.crops {
		if c.ID == id {
			return c, nil
		}
	}
	return Crop{}, fmt.Errorf("%w: crop %q", ErrUnknown, id)
}
