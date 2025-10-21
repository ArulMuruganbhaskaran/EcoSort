
'use client';
import Image from 'next/image';
import { MapPin, Phone, Clock } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import placeholderImages from '@/lib/placeholder-images.json';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const recyclingCenters = [
  {
    name: 'GreenWay Recycling Hub',
    address: '123 Eco Lane, Greenfield, 12345',
    distance: '2.5 miles',
    phone: '555-123-4567',
    hours: 'Mon-Sat: 9am - 5pm',
    accepts: ['Plastic', 'Glass', 'Paper'],
  },
  {
    name: 'City Central Sorting Facility',
    address: '456 Urban Ave, Metropolis, 67890',
    distance: '4.8 miles',
    phone: '555-987-6543',
    hours: 'Mon-Fri: 8am - 6pm',
    accepts: ['Plastic', 'Metal', 'Electronics'],
  },
  {
    name: 'Evergreen Metals & E-Waste',
    address: '789 Industrial Park, Techtown, 54321',
    distance: '7.1 miles',
    phone: '555-555-5555',
    hours: 'Tue-Sat: 10am - 4pm',
    accepts: ['Metal', 'Electronics', 'Batteries'],
  },
];

export default function LocatorPage() {
  const mapImage = placeholderImages.placeholderImages.find(
    (img) => img.id === 'map-placeholder'
  );

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-lg font-semibold md:text-2xl font-headline">
          Nearby Recycling Centers
        </h1>
      </div>

      <div className="grid gap-6 md:grid-cols-3 lg:grid-cols-4 flex-1">
        <div className="md:col-span-1 lg:col-span-1 flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Find a Center</CardTitle>
              <CardDescription>Filter centers by location and waste type.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className='space-y-2'>
                <Label htmlFor="location">Your Location</Label>
                <Input id="location" placeholder="Enter zip code or city" defaultValue="Greenfield, 12345" />
              </div>
              <div className='space-y-2'>
                <Label htmlFor="waste-type">Waste Type</Label>
                <Select>
                  <SelectTrigger id="waste-type">
                    <SelectValue placeholder="All types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All types</SelectItem>
                    <SelectItem value="plastic">Plastic</SelectItem>
                    <SelectItem value="glass">Glass</SelectItem>
                    <SelectItem value="paper">Paper</SelectItem>
                    <SelectItem value="metal">Metal</SelectItem>
                    <SelectItem value="electronics">Electronics</SelectItem>
                    <SelectItem value="batteries">Batteries</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button className="w-full">Search</Button>
            </CardContent>
          </Card>
          
          <div className="overflow-auto">
            <div className="space-y-4">
            {recyclingCenters.map((center) => (
              <Card key={center.name} className="hover:bg-muted/50 transition-colors">
                <CardHeader>
                  <CardTitle className="text-base">{center.name}</CardTitle>
                  <CardDescription>{center.distance}</CardDescription>
                </CardHeader>
                <CardContent className="text-sm space-y-2">
                  <div className="flex items-start gap-2 text-muted-foreground">
                    <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
                    <span>{center.address}</span>
                  </div>
                   <div className="flex items-center gap-2 text-muted-foreground">
                    <Phone className="h-4 w-4 flex-shrink-0" />
                    <span>{center.phone}</span>
                  </div>
                   <div className="flex items-center gap-2 text-muted-foreground">
                    <Clock className="h-4 w-4 flex-shrink-0" />
                    <span>{center.hours}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
            </div>
          </div>
        </div>
        <div className="md:col-span-2 lg:col-span-3 h-[400px] md:h-full rounded-lg overflow-hidden border shadow-sm">
          {mapImage && (
            <Image
              src={mapImage.imageUrl}
              alt={mapImage.description}
              data-ai-hint={mapImage.imageHint}
              width={1200}
              height={800}
              className="w-full h-full object-cover"
            />
          )}
        </div>
      </div>
    </div>
  );
}
