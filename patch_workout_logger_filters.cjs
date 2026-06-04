const fs = require('fs');
const path = require('path');

const targetFile = path.join(__dirname, 'src/app/components/WorkoutLogger.tsx');
let content = fs.readFileSync(targetFile, 'utf8');

// 1. Add 'elite' to difficulty mappings
content = content.replace(
  "advanced: 'bg-red-500/20 text-red-400 border-red-500/30',",
  "advanced: 'bg-red-500/20 text-red-400 border-red-500/30',\n  elite: 'bg-purple-500/20 text-purple-400 border-purple-500/30',"
);
content = content.replace(
  "advanced: '★★★',",
  "advanced: '★★★',\n  elite: '★★★★',"
);

// 2. Replace filter state
const oldState = `  const [selectedEquipment, setSelectedEquipment] = useState<Equipment[]>([]);
  const [selectedMuscles, setSelectedMuscles] = useState<MuscleGroup[]>([]);
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty[]>([]);`;

const newState = `  const [homeOnly, setHomeOnly] = useState(false);
  const [noEquipment, setNoEquipment] = useState(false);
  const [bandsOnly, setBandsOnly] = useState(false);
  const [pullupBar, setPullupBar] = useState(false);
  const [ringsRequired, setRingsRequired] = useState(false);
  const [gymRequired, setGymRequired] = useState(false);`;

content = content.replace(oldState, newState);

// 3. Update filterExercises usage
const oldFilterMemo = `  // Filter exercises
  const filteredExercises = useMemo(() => {
    return filterExercises({
      equipment: selectedEquipment.length > 0 ? selectedEquipment : undefined,
      muscles: selectedMuscles.length > 0 ? selectedMuscles : undefined,
      difficulty: selectedDifficulty.length > 0 ? selectedDifficulty : undefined,
      search: searchQuery || undefined,
    });
  }, [searchQuery, selectedEquipment, selectedMuscles, selectedDifficulty]);`;

const newFilterMemo = `  // Filter exercises
  const filteredExercises = useMemo(() => {
    return filterExercises({
      homeOnly,
      noEquipment,
      bandsOnly,
      pullupBar,
      ringsRequired,
      gymRequired,
      search: searchQuery || undefined,
    });
  }, [searchQuery, homeOnly, noEquipment, bandsOnly, pullupBar, ringsRequired, gymRequired]);`;

content = content.replace(oldFilterMemo, newFilterMemo);

// 4. Update activeFilterCount and toggle/clear functions
const oldFilterLogic = `  const activeFilterCount = selectedEquipment.length + selectedMuscles.length + selectedDifficulty.length;

  const toggleEquipment = (eq: Equipment) => {
    setSelectedEquipment(prev =>
      prev.includes(eq) ? prev.filter(e => e !== eq) : [...prev, eq]
    );
  };

  const toggleMuscle = (m: MuscleGroup) => {
    setSelectedMuscles(prev =>
      prev.includes(m) ? prev.filter(x => x !== m) : [...prev, m]
    );
  };

  const toggleDifficulty = (d: Difficulty) => {
    setSelectedDifficulty(prev =>
      prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d]
    );
  };

  const clearFilters = () => {
    setSelectedEquipment([]);
    setSelectedMuscles([]);
    setSelectedDifficulty([]);
    setSearchQuery('');
  };`;

const newFilterLogic = `  const activeFilterCount = (homeOnly ? 1 : 0) + (noEquipment ? 1 : 0) + (bandsOnly ? 1 : 0) + (pullupBar ? 1 : 0) + (ringsRequired ? 1 : 0) + (gymRequired ? 1 : 0);

  const clearFilters = () => {
    setHomeOnly(false);
    setNoEquipment(false);
    setBandsOnly(false);
    setPullupBar(false);
    setRingsRequired(false);
    setGymRequired(false);
    setSearchQuery('');
  };`;

content = content.replace(oldFilterLogic, newFilterLogic);

// 5. Replace filter UI panel
// We need to replace the entire <div className="p-3 mb-4 rounded-lg bg-card/50 border border-border/50 space-y-4"> block
const newFilterUI = `        {/* Filter Panel */}
        {showFilters && (
          <div className="p-3 mb-4 rounded-lg bg-card/50 border border-border/50 space-y-3">
            <div>
              <Label className="text-xs text-muted-foreground mb-2 block">Location</Label>
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => setHomeOnly(!homeOnly)}
                  className={\`text-[11px] px-2.5 py-1 rounded-full border transition-all \${
                    homeOnly ? 'bg-primary/20 text-primary border-primary/30' : 'bg-card hover:bg-muted border-border/50 text-muted-foreground'
                  }\`}
                >
                  ✓ Home Only
                </button>
                <button
                  onClick={() => setGymRequired(!gymRequired)}
                  className={\`text-[11px] px-2.5 py-1 rounded-full border transition-all \${
                    gymRequired ? 'bg-primary/20 text-primary border-primary/30' : 'bg-card hover:bg-muted border-border/50 text-muted-foreground'
                  }\`}
                >
                  ✓ Gym Required
                </button>
              </div>
            </div>

            <div>
              <Label className="text-xs text-muted-foreground mb-2 block">Equipment Constraints</Label>
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => setNoEquipment(!noEquipment)}
                  className={\`text-[11px] px-2.5 py-1 rounded-full border transition-all \${
                    noEquipment ? 'bg-primary/20 text-primary border-primary/30' : 'bg-card hover:bg-muted border-border/50 text-muted-foreground'
                  }\`}
                >
                  ✓ No Equipment
                </button>
                <button
                  onClick={() => setBandsOnly(!bandsOnly)}
                  className={\`text-[11px] px-2.5 py-1 rounded-full border transition-all \${
                    bandsOnly ? 'bg-primary/20 text-primary border-primary/30' : 'bg-card hover:bg-muted border-border/50 text-muted-foreground'
                  }\`}
                >
                  ✓ Resistance Bands
                </button>
                <button
                  onClick={() => setPullupBar(!pullupBar)}
                  className={\`text-[11px] px-2.5 py-1 rounded-full border transition-all \${
                    pullupBar ? 'bg-primary/20 text-primary border-primary/30' : 'bg-card hover:bg-muted border-border/50 text-muted-foreground'
                  }\`}
                >
                  ✓ Pull-Up Bar Required
                </button>
                <button
                  onClick={() => setRingsRequired(!ringsRequired)}
                  className={\`text-[11px] px-2.5 py-1 rounded-full border transition-all \${
                    ringsRequired ? 'bg-primary/20 text-primary border-primary/30' : 'bg-card hover:bg-muted border-border/50 text-muted-foreground'
                  }\`}
                >
                  ✓ Rings Required
                </button>
              </div>
            </div>

            {activeFilterCount > 0 && (
              <button
                onClick={clearFilters}
                className="text-xs text-muted-foreground hover:text-foreground transition-colors underline mt-2"
              >
                Clear all filters
              </button>
            )}
          </div>
        )}`;

content = content.replace(/\{\/\* Filter Panel \*\/\}[\s\S]*?(?=\{\/\* Results count \*\/)/, newFilterUI + '\n\n        ');

fs.writeFileSync(targetFile, content);
console.log('Successfully patched WorkoutLogger filters.');
