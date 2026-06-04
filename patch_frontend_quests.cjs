const fs = require('fs');
const path = require('path');

const qbPath = path.join(__dirname, 'src/app/components/QuestBoard.tsx');
let qbContent = fs.readFileSync(qbPath, 'utf8');

// 1. Update handleClaimReward to handle bonus XP notification
const oldClaimSuccess = `        // Show success feedback
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });

        if (data.leveledUp) {
          toast.success(\`Quest Complete! Level Up! Now Level \${data.profile.level}\`, {
            description: \`You gained \${data.profile.statPoints} stat points!\`
          });
        } else {
          toast.success(\`Quest Complete! +\${quests.find(q => q.id === questId)?.reward} XP\`);
        }

        onQuestComplete?.();`;

const newClaimSuccess = `        // Update quest state
        const updatedQuests = quests.map(q => q.id === questId ? { ...q, completed: true, progress: q.target } : q);
        setQuests(updatedQuests);

        // Show success feedback
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });
        
        const allCompleted = updatedQuests.every(q => q.completed);

        if (allCompleted) {
           toast.success('Daily Quests Cleared! +1000 Bonus XP', {
             description: 'Outstanding Performance, Hunter.'
           });
           confetti({
             particleCount: 200,
             spread: 100,
             origin: { y: 0.5 }
           });
        } else if (data.leveledUp) {
          toast.success(\`Quest Complete! Level Up! Now Level \${data.profile.level}\`, {
            description: \`You gained \${data.profile.statPoints} stat points!\`
          });
        } else {
          toast.success(\`Quest Complete! +\${quests.find(q => q.id === questId)?.reward} XP\`);
        }

        onQuestComplete?.();`;

qbContent = qbContent.replace(/        \/\/ Update quest state[\s\S]*?onQuestComplete\?\.\(\);\s*\}\s*\} catch/g, newClaimSuccess + '\n      }\n    } catch');

// 2. Modify the mapping of quests to remove progress bar and add interactive checkbox
const oldQuestMap = `          {quests.map((quest) => {
            const progressPercent = (quest.progress / quest.target) * 100;
            const isClaimable = quest.progress >= quest.target && !quest.completed;

            return (
              <Card
                key={quest.id}
                className={\`transition-all \${
                  quest.completed
                    ? 'border-green-500/30 bg-green-500/5'
                    : isClaimable
                    ? 'border-secondary/50 bg-secondary/10 shadow-lg shadow-secondary/20'
                    : 'border-border/50'
                }\`}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      {quest.completed ? (
                        <CheckCircle2 className="w-6 h-6 text-green-500 mt-1" />
                      ) : (
                        <Circle className="w-6 h-6 text-muted-foreground mt-1" />
                      )}
                      <div>
                        <CardTitle className="text-lg">{quest.name}</CardTitle>
                        <CardDescription>{quest.description}</CardDescription>
                      </div>
                    </div>
                    <Badge variant={quest.completed ? "default" : "secondary"} className="flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      {quest.reward} XP
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-muted-foreground">Progress</span>
                      <span className="font-medium">
                        {quest.progress} / {quest.target}
                      </span>
                    </div>
                    <Progress
                      value={progressPercent}
                      className={\`h-2 \${
                        quest.completed
                          ? '[&>div]:bg-green-500'
                          : isClaimable
                          ? '[&>div]:bg-secondary'
                          : ''
                      }\`}
                    />
                  </div>

                  {isClaimable && (
                    <Button
                      onClick={() => handleClaimReward(quest.id)}
                      disabled={claiming === quest.id}
                      className="w-full"
                    >
                      {claiming === quest.id ? 'Claiming...' : 'Claim Reward'}
                    </Button>
                  )}

                  {quest.completed && (
                    <div className="flex items-center justify-center gap-2 text-green-500 font-medium">
                      <CheckCircle2 className="w-4 h-4" />
                      Quest Completed
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}`;

const newQuestMap = `          {quests.map((quest) => {
            const isClaiming = claiming === quest.id;

            return (
              <Card
                key={quest.id}
                className={\`transition-all \${
                  quest.completed
                    ? 'border-green-500/50 bg-green-500/10 scale-[0.98] opacity-80'
                    : 'border-secondary/30 hover:border-secondary/60 hover:bg-secondary/5 hover:-translate-y-1 cursor-pointer'
                }\`}
                onClick={() => !quest.completed && !isClaiming && handleClaimReward(quest.id)}
              >
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 flex-1">
                      <div className={\`flex-shrink-0 transition-all duration-300 \${quest.completed ? 'scale-110' : 'hover:scale-110'}\`}>
                        {quest.completed ? (
                          <CheckCircle2 className="w-8 h-8 text-green-500 shadow-green-500/50 drop-shadow-md" />
                        ) : isClaiming ? (
                          <div className="w-8 h-8 rounded-full border-2 border-secondary border-t-transparent animate-spin" />
                        ) : (
                          <Circle className="w-8 h-8 text-secondary/50 hover:text-secondary transition-colors" />
                        )}
                      </div>
                      <div>
                        <CardTitle className={\`text-lg transition-colors \${quest.completed ? 'text-green-500 line-through' : ''}\`}>
                          {quest.name}
                        </CardTitle>
                        <CardDescription className={\`\${quest.completed ? 'opacity-50' : ''}\`}>
                          {quest.description}
                        </CardDescription>
                      </div>
                    </div>
                    <Badge variant={quest.completed ? "outline" : "secondary"} className={\`flex items-center gap-1 \${quest.completed ? 'border-green-500 text-green-500' : ''}\`}>
                      <Sparkles className="w-3 h-3" />
                      +{quest.reward} XP
                    </Badge>
                  </div>
                </CardHeader>
              </Card>
            );
          })}`;

qbContent = qbContent.replace(oldQuestMap, newQuestMap);

fs.writeFileSync(qbPath, qbContent);
console.log('Frontend QuestBoard Patched successfully.');
