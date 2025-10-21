import Image from 'next/image';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import placeholderImages from '@/lib/placeholder-images.json';

const educationContent = [
  {
    id: 'dos-and-donts',
    title: "Recycling Do's and Don'ts",
    imageId: 'education-plastic',
    content: (
        <div className="space-y-4">
            <div>
                <h3 className="font-semibold text-green-700">Do's:</h3>
                <ul className="list-disc list-inside space-y-1 mt-2">
                    <li>Clean and dry your recyclables before putting them in the bin.</li>
                    <li>Recycle plastic bottles, jars, and jugs.</li>
                    <li>Flatten cardboard boxes to save space.</li>
                    <li>Check local guidelines for what's accepted in your area.</li>
                </ul>
            </div>
             <div>
                <h3 className="font-semibold text-red-700">Don'ts:</h3>
                <ul className="list-disc list-inside space-y-1 mt-2">
                    <li>Do not recycle plastic bags in your curbside bin (take them to a store drop-off).</li>
                    <li>Do not recycle food-soiled items like greasy pizza boxes.</li>
                    <li>Do not recycle small items like bottle caps or straws unless they are contained.</li>
                    <li>Avoid "wish-cycling" – when in doubt, throw it out.</li>
                </ul>
            </div>
        </div>
    ),
  },
  {
    id: 'composting-basics',
    title: 'Composting Basics',
    imageId: 'education-compost',
    content: (
      <p>
        Composting is a great way to reduce landfill waste and create nutrient-rich soil for your garden. Start a compost pile or bin with a mix of "greens" (like vegetable scraps and grass clippings) and "browns" (like dried leaves and cardboard). Keep it moist and turn it regularly to speed up decomposition.
      </p>
    ),
  },
  {
    id: 'glass-recycling',
    title: 'The Impact of Glass Recycling',
    imageId: 'education-glass',
    content: (
      <p>
        Glass is 100% recyclable and can be recycled endlessly without loss in quality or purity. Recycling glass containers saves energy and reduces emissions. For every 6 tons of glass recycled, we save 1 ton of CO2 from being released into the atmosphere. Remember to rinse your glass bottles and jars before recycling.
      </p>
    ),
  },
];

export default function EducationHubPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center">
        <h1 className="text-lg font-semibold md:text-2xl font-headline">
          Waste Education Hub
        </h1>
      </div>
      <p className="text-muted-foreground">
        Your one-stop resource for learning about waste management, recycling, and sustainable living.
      </p>
      <div className="w-full">
        <Accordion type="single" collapsible className="w-full">
          {educationContent.map((item) => {
            const image = placeholderImages.placeholderImages.find(
              (img) => img.id === item.imageId
            );
            return (
              <AccordionItem value={item.id} key={item.id}>
                <AccordionTrigger className="text-base font-semibold hover:no-underline">
                  {item.title}
                </AccordionTrigger>
                <AccordionContent className="pt-2">
                    <div className="grid md:grid-cols-3 gap-4">
                        {image && (
                           <div className="md:col-span-1 relative aspect-video">
                                 <Image
                                    src={image.imageUrl}
                                    alt={image.description}
                                    data-ai-hint={image.imageHint}
                                    fill
                                    className="object-cover rounded-lg"
                                />
                           </div>
                        )}
                        <div className="md:col-span-2 text-base text-muted-foreground leading-relaxed">
                            {item.content}
                        </div>
                    </div>
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>
      </div>
    </div>
  );
}
