
'use client';

import { Share2, Trophy } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
  } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

const leaderboardData = [
  { rank: 1, name: 'Alex Green', points: 12580, avatar: 'https://i.pravatar.cc/40?u=a042581f4e29026704d' },
  { rank: 2, name: 'Samantha Bloom', points: 11230, avatar: 'https://i.pravatar.cc/40?u=a042581f4e29026705d' },
  { rank: 3, name: 'Leo River', points: 10890, avatar: 'https://i.pravatar.cc/40?u=a042581f4e29026706d' },
  { rank: 4, name: 'You', points: 9750, avatar: 'https://i.pravatar.cc/40?u=a042581f4e29026707d', isCurrentUser: true },
  { rank: 5, name: 'Chloe Woods', points: 8540, avatar: 'https://i.pravatar.cc/40?u=a042581f4e29026708d' },
  { rank: 6, name: 'David Stone', points: 7990, avatar: 'https://i.pravatar.cc/40?u=a042581f4e29026709d' },
  { rank: 7, name: 'Maya Patel', points: 7500, avatar: 'https://i.pravatar.cc/40?u=a042581f4e29026710d' },
];

function RankIcon({ rank }: { rank: number }) {
  if (rank === 1) return <Trophy className="h-5 w-5 text-yellow-500" />;
  if (rank === 2) return <Trophy className="h-5 w-5 text-slate-400" />;
  if (rank === 3) return <Trophy className="h-5 w-5 text-yellow-700" />;
  return <span className="font-medium text-muted-foreground">{rank}</span>;
}


export default function LeaderboardPage() {
  const { toast } = useToast();
  const currentUser = leaderboardData.find(user => user.isCurrentUser);

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({
        title: 'Rank Copied!',
        description: 'Your rank has been copied to the clipboard.',
      });
    } catch (error) {
      console.error('Error copying to clipboard:', error);
      toast({
        variant: 'destructive',
        title: 'Copy Failed',
        description: 'Could not copy rank to clipboard.',
      });
    }
  };

  const handleShare = async () => {
    if (!currentUser) return;

    const shareText = `I'm rank #${currentUser.rank} on the EcoSort leaderboard with ${currentUser.points.toLocaleString()} points! Come join me.`;
    const shareData = {
        title: 'EcoSort Leaderboard',
        text: shareText,
        url: window.location.href,
    };

    if (navigator.share) {
        try {
            await navigator.share(shareData);
        } catch (error) {
            console.error('Error sharing:', error);
            // Fallback to clipboard if sharing fails
            await copyToClipboard(shareText);
        }
    } else {
        await copyToClipboard(shareText);
    }
  };


  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold md:text-2xl font-headline">
          Community Leaderboard
        </h1>
        <Button onClick={handleShare}>
          <Share2 className="mr-2 h-4 w-4" />
          Share Your Rank
        </Button>
      </div>

      <Card>
        <CardHeader>
            <CardTitle>Top Recyclers</CardTitle>
            <CardDescription>See who's leading the charge in your community.</CardDescription>
        </CardHeader>
        <CardContent>
            <Table>
            <TableHeader>
                <TableRow>
                <TableHead className="w-[80px] text-center">Rank</TableHead>
                <TableHead>User</TableHead>
                <TableHead className="text-right">EcoPoints</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {leaderboardData.map((user) => (
                <TableRow key={user.rank} className={user.isCurrentUser ? "bg-accent" : ""}>
                    <TableCell className="text-center">
                        <div className="flex justify-center items-center">
                            <RankIcon rank={user.rank} />
                        </div>
                    </TableCell>
                    <TableCell>
                    <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9">
                        <AvatarImage src={user.avatar} alt={user.name} />
                        <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <span className="font-medium">{user.name}</span>
                    </div>
                    </TableCell>
                    <TableCell className="text-right font-semibold text-primary">
                    {user.points.toLocaleString()}
                    </TableCell>
                </TableRow>
                ))}
            </TableBody>
            </Table>
        </CardContent>
      </Card>
    </div>
  );
}
