import { useTranslation } from "@/lib/i18n";
import { useQuery } from "@tanstack/react-query";
import { Navigation } from "@/components/ui/navigation";
import { PageWrapper } from "@/components/motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Trophy, Star, Crown, Award, Flame, HeartHandshake, LucideIcon, Diamond } from "lucide-react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";

interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  progress: number;
  threshold: number;
  isEarned: boolean;
  rewardPoints: number;
}

interface Reward {
  level: number;
  points: number;
  streak: number;
}

interface RewardsData {
  reward: Reward;
  achievements: Achievement[];
}

const iconMap: Record<string, React.ReactNode> = {
  'trophy': <Trophy className="h-6 w-6" />,
  'star': <Star className="h-6 w-6" />,
  'crown': <Crown className="h-6 w-6" />,
  'award': <Award className="h-6 w-6" />,
  'flame': <Flame className="h-6 w-6" />,
  'heart': <HeartHandshake className="h-6 w-6" />,
  'level-up': <HeartHandshake className="h-6 w-6" />,
  'diamond': <Diamond className="h-6 w-6" />,
};

export default function RewardsPage() {
  const { t } = useTranslation();

  const { data: rewardsData } = useQuery<RewardsData>({
    queryKey: ["/api/rewards"],
  });

  if (!rewardsData) return null;

  const { reward, achievements } = rewardsData;

  return (
    <PageWrapper>
      <div>
        <Navigation />
        <div className="container mx-auto py-8 pt-24 px-4">
          {/* Current Level and Points */}
          <div className="mb-8">
            <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
              <CardContent className="pt-6">
                <div className="text-center">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary text-primary-foreground mb-4"
                  >
                    <span className="text-2xl font-bold">{reward.level}</span>
                  </motion.div>
                  <h2 className="text-2xl font-bold mb-2">Level {reward.level}</h2>
                  <p className="text-muted-foreground">
                    {reward.points} points • {reward.streak} day streak
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Achievements Grid */}
          <div className="grid gap-6 md:grid-cols-2">
            {achievements.map((achievement) => (
              <motion.div
                key={achievement.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Card className={achievement.isEarned ? "bg-primary/5" : undefined}>
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-2">
                        <div className={`p-2 rounded-lg ${
                          achievement.isEarned ? 'bg-primary text-primary-foreground' : 'bg-muted'
                        }`}>
                          {iconMap[achievement.icon]}
                        </div>
                        <div>
                          <CardTitle className="text-lg">
                            {achievement.name}
                          </CardTitle>
                          <p className="text-sm text-muted-foreground">
                            {achievement.description}
                          </p>
                        </div>
                      </div>
                      {achievement.isEarned && (
                        <Badge variant="default">
                          +{achievement.rewardPoints}
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <Progress 
                        value={Math.min(100, (achievement.progress / achievement.threshold) * 100)} 
                      />
                      <p className="text-sm text-muted-foreground text-right">
                        {achievement.progress} / {achievement.threshold}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}