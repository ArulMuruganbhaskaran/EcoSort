import Image from 'next/image';
import { Trophy } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import placeholderImages from '@/lib/placeholder-images.json';
import { Progress } from '@/components/ui/progress';

const rewards = [
  {
    id: 1,
    title: '15% Off at The Green Bean Cafe',
    points: 1500,
    imageId: 'reward-voucher-1',
  },
  {
    id: 2,
    title: '$5 Voucher for FreshFarm Market',
    points: 2000,
    imageId: 'reward-voucher-2',
  },
  {
    id: 3,
    title: '20% Off at Re:Fill Zero-Waste Store',
    points: 2500,
    imageId: 'reward-voucher-3',
  },
  {
    id: 4,
    title: "Digital Badge: 'Recycling Rookie'",
    points: 500,
    imageId: 'reward-badge-1',
  },
];

const userPoints = 1780;
const nextRewardTier = 2000;

export default function RewardsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold md:text-2xl font-headline">
          Rewards & Points
        </h1>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardDescription>Your EcoPoints Balance</CardDescription>
            <CardTitle className="text-4xl font-bold">{userPoints.toLocaleString()} pts</CardTitle>
          </div>
          <Trophy className="h-12 w-12 text-primary" />
        </CardHeader>
        <CardContent>
            <div className="space-y-2">
                <Progress value={(userPoints / nextRewardTier) * 100} />
                <p className="text-sm text-muted-foreground">
                    You are {nextRewardTier - userPoints} points away from your next reward tier!
                </p>
            </div>
        </CardContent>
      </Card>

      <div>
        <h2 className="text-xl font-semibold font-headline mb-4">Redeem Your Points</h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {rewards.map((reward) => {
            const image = placeholderImages.placeholderImages.find(
              (img) => img.id === reward.imageId
            );
            const canRedeem = userPoints >= reward.points;

            return (
              <Card key={reward.id} className="flex flex-col">
                <CardHeader className="p-0">
                  <div className="aspect-video relative">
                    {image && (
                      <Image
                        src={image.imageUrl}
                        alt={image.description}
                        data-ai-hint={image.imageHint}
                        fill
                        className="object-cover rounded-t-lg"
                      />
                    )}
                  </div>
                </CardHeader>
                <CardContent className="flex-1 pt-6">
                  <h3 className="text-base font-semibold">{reward.title}</h3>
                </CardContent>
                <CardFooter className="flex justify-between items-center">
                  <div className="font-bold text-primary">
                    {reward.points.toLocaleString()} pts
                  </div>
                  <Button disabled={!canRedeem}>Redeem</Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
