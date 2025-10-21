import ScannerForm from './scanner-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function SmartScannerPage() {
  return (
    <>
      <div className="flex items-center">
        <h1 className="text-lg font-semibold md:text-2xl font-headline">Smart Waste Scanner</h1>
      </div>
      <div
        className="flex flex-1 rounded-lg border border-dashed shadow-sm"
        x-chunk="dashboard-02-chunk-1"
      >
        <div className="flex flex-col items-center justify-center w-full gap-4 p-4 lg:p-6">
          <ScannerForm />
        </div>
      </div>
    </>
  );
}
