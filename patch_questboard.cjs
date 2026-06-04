const fs = require('fs');
const path = require('path');

let content = fs.readFileSync(path.join(__dirname, 'src/app/components/QuestBoard.tsx'), 'utf8');

// The main return block is:
/*
  return (
    <div className="space-y-6">
      <Card className="border-secondary/30 bg-gradient-to-br from-card to-secondary/5">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="w-6 h-6 text-secondary" />
                Daily Quests
              </CardTitle>
...
      <div className="grid gap-4">
        {quests.map((quest) => {
*/

const newReturn = `
  return (
    <div className="space-y-8">
      {/* Daily Quests Section */}
      <section>
        <Card className="border-secondary/30 bg-gradient-to-br from-card to-secondary/5 mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2 tracking-widest uppercase">
                  <Trophy className="w-6 h-6 text-secondary" />
                  Daily Quests
                </CardTitle>
                <CardDescription>Complete daily missions to earn XP</CardDescription>
              </div>
              <Badge variant="outline" className="border-secondary text-secondary">
                {completedCount} / {quests.length} Complete
              </Badge>
            </div>
          </CardHeader>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {quests.map((quest) => {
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
          })}
        </div>
      </section>

      {/* Weekly Quests Section */}
      <section>
        <h3 className="text-xl font-bold text-primary mb-4 flex items-center gap-2 tracking-widest uppercase">
          <Sparkles className="w-5 h-5 text-primary" /> Weekly Quests
        </h3>
        <Card className="border-primary/20 bg-card/50 opacity-70">
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground text-center flex flex-col items-center gap-2">
              <span className="text-lg">🔒</span>
              [SYSTEM: Weekly Quests will unlock at Level 5]
            </p>
          </CardContent>
        </Card>
      </section>

      {/* Boss Quests Section */}
      <section>
        <h3 className="text-xl font-bold text-red-500 mb-4 flex items-center gap-2 tracking-widest uppercase" style={{ textShadow: '0 0 10px rgba(255,0,0,0.2)' }}>
          <Trophy className="w-5 h-5 text-red-500" /> Boss Quests
        </h3>
        <Card className="border-red-500/20 bg-red-950/10 opacity-70">
          <CardContent className="pt-6">
            <p className="text-sm text-red-400/70 text-center flex flex-col items-center gap-2">
              <span className="text-lg">⚠️</span>
              [SYSTEM WARNING: Your stats are too low to challenge a Boss. Survive longer to unlock.]
            </p>
          </CardContent>
        </Card>
      </section>

      <Card className="border-primary/20 bg-primary/5 mt-8">
        <CardContent className="pt-6">
          <p className="text-sm text-muted-foreground text-center">
            [SYSTEM: Daily Quests reset at midnight. Clear dungeons to complete quests.]
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
`;

content = content.replace(/return \([\s\S]*\}\n/m, newReturn);
fs.writeFileSync(path.join(__dirname, 'src/app/components/QuestBoard.tsx'), content);
console.log('QuestBoard updated');
