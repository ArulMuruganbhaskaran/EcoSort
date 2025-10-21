
'use client';
import { useState, useMemo } from 'react';
import { MapPin, Phone, Clock, Search } from 'lucide-react';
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import dynamic from 'next/dynamic';
import 'leaflet/dist/leaflet.css';

const allRecyclingCenters = [
  {
    name: 'Green-O-Tech India',
    address: 'Plot No. 23, Udyog Vihar, Phase IV, Gurgaon, Haryana 122015',
    city: 'gurgaon',
    phone: '+91 98733 22733',
    hours: 'Mon-Sat: 10am - 6pm',
    accepts: ['E-Waste', 'Batteries'],
    coords: [28.498, 77.087],
  },
  {
    name: 'EcoReco',
    address: 'Andheri East, Mumbai, Maharashtra 400069',
    city: 'mumbai',
    phone: '+91 22 4972 9843',
    hours: 'Mon-Sat: 9am - 6pm',
    accepts: ['Plastic', 'Metal', 'E-Waste'],
    coords: [19.11, 72.86],
  },
  {
    name: 'Saahas Zero Waste',
    address: '#21, MCHS Colony, 5th C Cross, 16th Main, BTM 2nd Stage, Bangalore, 560076',
    city: 'bangalore',
    phone: '+91 97421 97422',
    hours: 'Mon-Fri: 9am - 5pm',
    accepts: ['Plastic', 'Paper', 'Organic Waste'],
    coords: [12.91, 77.61],
  },
  {
    name: 'TrashCon',
    address: 'Peenya Industrial Area, Bengaluru, Karnataka 560058',
    city: 'bangalore',
    phone: '+91 88844 49301',
    hours: 'Mon-Sat: 9:30am - 6:30pm',
    accepts: ['Plastic', 'Paper', 'Metal'],
    coords: [13.03, 77.51],
  },
  {
    name: 'Vembla',
    address: 'Guindy Industrial Estate, Chennai, Tamil Nadu 600032',
    city: 'chennai',
    phone: '+91 44 4214 6690',
    hours: 'Mon-Sat: 10am - 7pm',
    accepts: ['E-Waste'],
    coords: [13.00, 80.20]
  }
];

const Map = dynamic(
  () => import('@/components/map'),
  { 
    loading: () => <div className="w-full h-full bg-muted animate-pulse rounded-lg" />,
    ssr: false
  }
);


export default function LocatorPage() {
  const [location, setLocation] = useState('bangalore');
  const [wasteType, setWasteType] = useState('all');
  const [filteredCenters, setFilteredCenters] = useState(
    allRecyclingCenters.filter(c => c.city.toLowerCase().includes('bangalore'))
  );

  const handleSearch = () => {
    const searchLocation = location.toLowerCase();
    const newFilteredCenters = allRecyclingCenters.filter(center => {
      const matchesLocation = center.city.toLowerCase().includes(searchLocation) ||
                              center.address.toLowerCase().includes(searchLocation);
      const matchesWasteType = wasteType === 'all' || center.accepts.some(t => t.toLowerCase() === wasteType);
      return matchesLocation && matchesWasteType;
    });
    setFilteredCenters(newFilteredCenters);
  };
  
  const uniqueWasteTypes = useMemo(() => {
    const types = new Set<string>();
    allRecyclingCenters.forEach(center => {
      center.accepts.forEach(type => types.add(type));
    });
    return Array.from(types);
  }, []);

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
                <Input 
                  id="location" 
                  placeholder="Enter city or pincode" 
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
              <div className='space-y-2'>
                <Label htmlFor="waste-type">Waste Type</Label>
                <Select value={wasteType} onValueChange={setWasteType}>
                  <SelectTrigger id="waste-type">
                    <SelectValue placeholder="All types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All types</SelectItem>
                    {uniqueWasteTypes.map(type => (
                      <SelectItem key={type} value={type.toLowerCase()}>{type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button className="w-full" onClick={handleSearch}>
                <Search className="mr-2 h-4 w-4" />
                Search
              </Button>
            </CardContent>
          </Card>
          
          <div className="overflow-auto flex-1">
            <div className="space-y-4 h-full">
            {filteredCenters.length > 0 ? (
                filteredCenters.map((center) => (
                  <Card key={center.name} className="hover:bg-muted/50 transition-colors">
                    <CardHeader>
                      <CardTitle className="text-base">{center.name}</CardTitle>
                      <CardDescription>{center.city}</CardDescription>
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
                ))
            ) : (
                <div className="flex items-center justify-center h-full text-center text-muted-foreground">
                    <p>No centers found for your search.</p>
                </div>
            )}
            </div>
          </div>
        </div>
        <div className="md:col-span-2 lg:col-span-3 h-[400px] md:h-full rounded-lg overflow-hidden border shadow-sm">
          <Map centers={filteredCenters} />
        </div>
      </div>
    </div>
  );
}
