const fs = require('fs');
const path = require('path');

const targetFile = path.join(__dirname, 'src/app/components/WorkoutLogger.tsx');
let content = fs.readFileSync(targetFile, 'utf8');

// 1. Add Accordion import
if (!content.includes('AccordionItem')) {
  content = content.replace(
    "import { Button } from './ui/button';",
    "import { Button } from './ui/button';\nimport { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion';"
  );
}

// 2. Add CATEGORY_INFO and ExerciseCategory to exerciseData imports
if (!content.includes('CATEGORY_INFO')) {
  content = content.replace(
    "MUSCLE_GROUP_INFO,",
    "MUSCLE_GROUP_INFO,\n  CATEGORY_INFO,\n  type ExerciseCategory,"
  );
}

// 3. Add grouping logic inside WorkoutLogger
const groupLogic = `  // Group exercises by category
  const groupedExercises = useMemo(() => {
    const groups: Partial<Record<ExerciseCategory, Exercise[]>> = {};
    filteredExercises.forEach(ex => {
      if (!groups[ex.category]) groups[ex.category] = [];
      groups[ex.category].push(ex);
    });
    // Sort categories by predefined order
    const orderedKeys = Object.keys(CATEGORY_INFO) as ExerciseCategory[];
    return orderedKeys
      .filter(key => groups[key] && groups[key].length > 0)
      .map(key => ({ category: key, exercises: groups[key]! }));
  }, [filteredExercises]);

  const activeFilterCount`;

content = content.replace('  const activeFilterCount', groupLogic);

// 4. Replace the Exercise List rendering
const newListRendering = `        {/* Exercise List */}
        <div className="space-y-4 max-h-[420px] overflow-y-auto pr-2 custom-scrollbar">
          {filteredExercises.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Dumbbell className="w-10 h-10 mx-auto mb-2 opacity-30" />
              <p className="text-sm">No exercises match your filters</p>
              <button
                onClick={clearFilters}
                className="text-xs text-primary hover:text-primary/80 mt-1 underline"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <Accordion type="multiple" className="w-full">
              {groupedExercises.map(({ category, exercises }) => {
                const info = CATEGORY_INFO[category];
                return (
                  <AccordionItem value={category} key={category} className="border-border/50 bg-card/30 rounded-lg mb-2 overflow-hidden px-1">
                    <AccordionTrigger className="hover:no-underline py-3 px-3 rounded-md hover:bg-card/50 transition-colors">
                      <div className="flex items-center gap-3 text-left">
                        <div 
                          className="w-2 h-2 rounded-full" 
                          style={{ backgroundColor: info?.color || '#ef4444' }} 
                        />
                        <span className="font-semibold">{info?.label || category}</span>
                        <span className="text-xs text-muted-foreground bg-background/50 px-2 py-0.5 rounded-full">
                          {exercises.length}
                        </span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="px-1 pt-1 pb-3 space-y-2">
                      {exercises.map(exercise => (
                        <button
                          key={exercise.id}
                          onClick={() => setSelectedExercise(exercise)}
                          className="w-full text-left p-3 rounded-lg border border-border/50 bg-card/50 hover:bg-card hover:border-primary/30 hover:shadow-md hover:shadow-primary/5 transition-all duration-200 group"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-medium text-sm group-hover:text-primary transition-colors truncate">
                                  {exercise.name}
                                </span>
                                <span className={\`text-[10px] px-1.5 py-0.5 rounded border shrink-0 \${DIFFICULTY_COLORS[exercise.difficulty]}\`}>
                                  {DIFFICULTY_LABELS[exercise.difficulty]}
                                </span>
                              </div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-[11px] text-muted-foreground">
                                  {EQUIPMENT_INFO[exercise.equipment].emoji} {EQUIPMENT_INFO[exercise.equipment].label}
                                </span>
                                <span className="text-[11px] text-muted-foreground">•</span>
                                {exercise.primaryMuscles.slice(0, 3).map(m => (
                                  <span
                                    key={m}
                                    className="text-[10px] px-1.5 py-0.5 rounded-full"
                                    style={{
                                      backgroundColor: \`\${MUSCLE_GROUP_INFO[m].color}18\`,
                                      color: MUSCLE_GROUP_INFO[m].color,
                                    }}
                                  >
                                    {MUSCLE_GROUP_INFO[m].label}
                                  </span>
                                ))}
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <span className="text-xs font-bold text-purple-400">+{exercise.baseXP} XP</span>
                            </div>
                          </div>
                        </button>
                      ))}
                    </AccordionContent>
                  </AccordionItem>
                );
              })}
            </Accordion>
          )}
        </div>`;

content = content.replace(
  /\{\/\* Exercise List \*\/\}\s*<div className="space-y-2 max-h-\[420px\] overflow-y-auto pr-1 custom-scrollbar">[\s\S]*?<\/div>\s*<\/CardContent>/,
  newListRendering + '\n      </CardContent>'
);

fs.writeFileSync(targetFile, content);
console.log('Successfully patched WorkoutLogger.tsx');
