
'use client';

import { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import { Trophy } from 'lucide-react';
import { doc, runTransaction, serverTimestamp, onSnapshot, collection } from 'firebase/firestore';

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
import { useFirestore, useUser, errorEmitter, FirestorePermissionError, useMemoFirebase, useCollection } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

const rewards = [
    {
      id: 'badge-green-starter',
      title: "Digital Badge: 'Green Starter'",
      points: 500,
      imageId: 'reward-badge-starter',
    },
    {
      id: 'badge-eco-warrior',
      title: "Digital Badge: 'Eco-Warrior'",
      points: 500,
      imageId: 'reward-badge-1',
    },
    {
      id: 'recharge-50',
      title: '₹50 Mobile Recharge Voucher',
      points: 1000,
      imageId: 'reward-recharge',
    },
    {
      id: 'zomato-100',
      title: '₹100 Off on Zomato Order',
      points: 1500,
      imageId: 'reward-zomato',
    },
    {
      id: 'myntra-150',
      title: '₹150 Off on Myntra',
      points: 2000,
      imageId: 'reward-myntra',
    },
  ];

const nextRewardTier = 2000;
const NEW_USER_POINTS = 500;

export default function RewardsPage() {
  const { toast } = useToast();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const [userPoints, setUserPoints] = useState(0);
  const [isUserDocLoading, setIsUserDocLoading] = useState(true);

  const userRewardsRef = useMemoFirebase(() => {
    if (!user?.uid || !firestore) return null;
    return collection(firestore, 'users', user.uid, 'userRewards');
  }, [user?.uid, firestore]);

  const { data: redeemedRewards, isLoading: areRedeemedRewardsLoading } = useCollection(userRewardsRef);
  
  const redeemedRewardIds = useMemo(() => {
    return new Set(redeemedRewards?.map(r => r.id));
  }, [redeemedRewards]);


  useEffect(() => {
    if (user?.uid && firestore) {
      setIsUserDocLoading(true);
      const userRef = doc(firestore, 'users', user.uid);
      const unsubscribe = onSnapshot(userRef, (doc) => {
        if (doc.exists()) {
          setUserPoints(doc.data().ecoPoints || 0);
          setIsUserDocLoading(false);
        } else {
          // If the document doesn't exist, it might be a new user.
          // Let's attempt to create it.
          runTransaction(firestore, async (transaction) => {
            const userDoc = await transaction.get(userRef);
            if (!userDoc.exists()) {
              transaction.set(userRef, {
                ecoPoints: NEW_USER_POINTS,
                email: user.email,
                username: user.displayName,
                registrationDate: user.metadata.creationTime || new Date().toISOString(),
              });
              setUserPoints(NEW_USER_POINTS);
            } else {
              setUserPoints(userDoc.data().ecoPoints || 0);
            }
          }).then(() => {
            setIsUserDocLoading(false);
          }).catch(e => {
            setIsUserDocLoading(false);
            console.error("Failed to initialize user document:", e);
          });
        }
      }, (error) => {
        console.error("Error fetching user data:", error);
        setIsUserDocLoading(false);
      });

      return () => unsubscribe();
    } else if (!isUserLoading) {
        setIsUserDocLoading(false);
        setUserPoints(0);
    }
  }, [user?.uid, firestore, isUserLoading, user]);

  const handleRedeem = async (reward: (typeof rewards)[0]) => {
    if (!user || !firestore) {
        toast({ variant: 'destructive', title: 'You must be logged in to redeem rewards.' });
        return;
    }

    if (redeemedRewardIds.has(reward.id)) {
        toast({ variant: 'destructive', title: 'Already Redeemed', description: 'You have already redeemed this reward.' });
        return;
    }

    const userRef = doc(firestore, 'users', user.uid);
    const userRewardRef = doc(firestore, 'users', user.uid, 'userRewards', reward.id);

    runTransaction(firestore, async (transaction) => {
        const userDoc = await transaction.get(userRef);
        let currentPoints = 0;

        if (userDoc.exists()) {
            currentPoints = userDoc.data().ecoPoints || 0;
        } else {
            // This case should ideally be handled by the useEffect, but as a fallback:
            currentPoints = NEW_USER_POINTS;
        }
        
        let newPoints;
        const isGift = reward.id === 'badge-green-starter';

        if (isGift) {
            newPoints = currentPoints + reward.points;
        } else {
            if (currentPoints < reward.points) {
                throw new Error("You don't have enough points to redeem this reward.");
            }
            newPoints = currentPoints - reward.points;
        }
        
        const userData = {
            ecoPoints: newPoints,
        };

        // Use transaction.set with merge:true which acts as set or update.
        transaction.set(userRef, userData, { merge: true });

        transaction.set(userRewardRef, {
            rewardId: reward.id,
            redemptionDate: serverTimestamp(),
            rewardName: reward.title,
            pointsCost: isGift ? -reward.points : reward.points, // Store as negative for gifts
        });
    }).then(() => {
        toast({
            title: 'Reward Redeemed!',
            description: `You have successfully redeemed "${reward.title}".`,
        });
    }).catch((e: any) => {
        if (e.message.includes("enough points")) {
            toast({
                variant: 'destructive',
                title: 'Redemption Failed',
                description: e.message,
            });
        } else {
            // This is likely a permissions error.
            // We emit a detailed error for the listener to catch.
            const permissionError = new FirestorePermissionError({
                path: userRef.path, // The primary path being written to.
                operation: 'write', // A transaction can be a create or update.
                // We don't have the final data state, but we can provide the intent.
                requestResourceData: { 
                    ecoPoints: `(new balance)`,
                    redeemedReward: reward.title 
                }
            });
            errorEmitter.emit('permission-error', permissionError);
        }
    });
  };

  const isLoading = isUserLoading || isUserDocLoading || areRedeemedRewardsLoading;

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
            {isLoading ? (
                <Skeleton className="h-10 w-48 mt-1" />
            ) : (
                <CardTitle className="text-4xl font-bold">{userPoints.toLocaleString()} pts</CardTitle>
            )}
          </div>
          <Trophy className="h-12 w-12 text-primary" />
        </CardHeader>
        <CardContent>
            <div className="space-y-2">
                {isLoading ? (
                    <>
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-3/4" />
                    </>
                ) : (
                    <>
                        <Progress value={(userPoints / nextRewardTier) * 100} />
                        <p className="text-sm text-muted-foreground">
                            You are {Math.max(0, nextRewardTier - userPoints)} points away from your next reward tier!
                        </p>
                    </>
                )}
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
            const isRedeemed = redeemedRewardIds.has(reward.id);
            const isGift = reward.id === 'badge-green-starter';
            // User can always redeem a gift if not already redeemed.
            const canRedeem = isGift ? !isRedeemed : userPoints >= reward.points;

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
                     {isRedeemed && (
                      <div className="absolute inset-0 bg-black/60 flex items-center justify-center rounded-t-lg">
                        <span className="text-white font-bold text-lg">REDEEMED</span>
                      </div>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="flex-1 pt-6">
                  <h3 className="text-base font-semibold">{reward.title}</h3>
                </CardContent>
                <CardFooter className="flex justify-between items-center">
                  <div className="font-bold text-primary">
                    {isGift
                        ? `+${reward.points.toLocaleString()} pts Gift`
                        : `${reward.points.toLocaleString()} pts`
                    }
                  </div>
                  <Button onClick={() => handleRedeem(reward)} disabled={!canRedeem || isLoading || isRedeemed}>
                    {isRedeemed ? 'Redeemed' : 'Redeem'}
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
