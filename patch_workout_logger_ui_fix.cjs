const fs = require('fs');
const path = require('path');

const targetFile = path.join(__dirname, 'src/app/components/WorkoutLogger.tsx');
let content = fs.readFileSync(targetFile, 'utf8');

const newFilterUI = `        {/* Filters Panel */}
        {showFilters && (
          <div className="space-y-3 p-3 mb-4 rounded-lg bg-background/50 border border-border/50 animate-in slide-in-from-top-2 duration-200">
            <div>
              <Label className="text-xs text-muted-foreground mb-2 block">Location</Label>
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => setHomeOnly(!homeOnly)}
                  className={\`text-[11px] px-2.5 py-1.5 rounded-full border transition-all \${
                    homeOnly ? 'bg-primary/20 text-primary border-primary/40 shadow-sm' : 'bg-card hover:bg-muted border-border/50 text-muted-foreground'
                  }\`}
                >
                  ✓ Home Only
                </button>
                <button
                  onClick={() => setGymRequired(!gymRequired)}
                  className={\`text-[11px] px-2.5 py-1.5 rounded-full border transition-all \${
                    gymRequired ? 'bg-primary/20 text-primary border-primary/40 shadow-sm' : 'bg-card hover:bg-muted border-border/50 text-muted-foreground'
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
                  className={\`text-[11px] px-2.5 py-1.5 rounded-full border transition-all \${
                    noEquipment ? 'bg-primary/20 text-primary border-primary/40 shadow-sm' : 'bg-card hover:bg-muted border-border/50 text-muted-foreground'
                  }\`}
                >
                  ✓ No Equipment
                </button>
                <button
                  onClick={() => setBandsOnly(!bandsOnly)}
                  className={\`text-[11px] px-2.5 py-1.5 rounded-full border transition-all \${
                    bandsOnly ? 'bg-primary/20 text-primary border-primary/40 shadow-sm' : 'bg-card hover:bg-muted border-border/50 text-muted-foreground'
                  }\`}
                >
                  ✓ Resistance Bands
                </button>
                <button
                  onClick={() => setPullupBar(!pullupBar)}
                  className={\`text-[11px] px-2.5 py-1.5 rounded-full border transition-all \${
                    pullupBar ? 'bg-primary/20 text-primary border-primary/40 shadow-sm' : 'bg-card hover:bg-muted border-border/50 text-muted-foreground'
                  }\`}
                >
                  ✓ Pull-Up Bar Required
                </button>
                <button
                  onClick={() => setRingsRequired(!ringsRequired)}
                  className={\`text-[11px] px-2.5 py-1.5 rounded-full border transition-all \${
                    ringsRequired ? 'bg-primary/20 text-primary border-primary/40 shadow-sm' : 'bg-card hover:bg-muted border-border/50 text-muted-foreground'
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

content = content.replace(/\{\/\* Filters Panel \*\/\}[\s\S]*?(?=\{\/\* Results count \*\/)/, newFilterUI + '\n\n        ');

fs.writeFileSync(targetFile, content);
console.log('Successfully patched WorkoutLogger UI.');
