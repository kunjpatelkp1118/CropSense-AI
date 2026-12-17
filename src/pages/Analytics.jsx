import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Bar, Radar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  RadialLinearScale,
  BarElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Download, FileText, Share2, Printer } from 'lucide-react';
import { PageTransition } from '../components/common/PageTransition';
import { GlassCard } from '../components/common/GlassCard';
import { Button } from '../components/common/Button';
import { SpinnerRing } from '../components/common/Loader';
import { useAppStore } from '../store/useAppStore';

ChartJS.register(RadialLinearScale, BarElement, Tooltip, Legend);

const Analytics = () => {
  const { predictions, zoneStatus, user } = useAppStore();
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownload = () => {
    setIsDownloading(true);
    setTimeout(() => {
      setIsDownloading(false);
      window.print();
    }, 800);
  };

  const barData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: 'Expected Yield (Tons)',
        data: [12, 19, 15, 22, 28, 30],
        backgroundColor: '#2E7D32',
        borderRadius: 6,
      },
      {
        label: 'Actual Yield (Tons)',
        data: [11, 18, 14, 20, 27, 29],
        backgroundColor: '#FBC02D',
        borderRadius: 6,
      }
    ]
  };

  const radarData = {
    labels: ['Nitrogen', 'Phosphorus', 'Potassium', 'Moisture', 'pH Level', 'Organic Carbon'],
    datasets: [
      {
        label: 'Current Field Metrics',
        data: [80, 65, 90, 70, 85, 60],
        backgroundColor: 'rgba(46, 125, 50, 0.2)',
        borderColor: '#2E7D32',
        pointBackgroundColor: '#2E7D32',
      },
      {
        label: 'Ideal Range',
        data: [85, 80, 85, 75, 90, 80],
        backgroundColor: 'rgba(251, 192, 45, 0.2)',
        borderColor: '#FBC02D',
        pointBackgroundColor: '#FBC02D',
      }
    ]
  };

  return (
    <PageTransition>
      {/* Visual content visible on-screen, hidden when printing */}
      <div className="space-y-6 print:hidden animate-fade-in">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Analytics & Reports</h1>
            <p className="text-gray-500 dark:text-gray-400">Comprehensive insights into farm performance.</p>
          </div>
          <div className="flex gap-3">
            <Button variant="secondary" className="px-4">
              <Share2 className="w-5 h-5" />
            </Button>
            <Button variant="secondary" className="px-4" onClick={() => window.print()}>
              <Printer className="w-5 h-5" />
            </Button>
            <Button onClick={handleDownload} disabled={isDownloading}>
              {isDownloading ? <SpinnerRing size="sm" className="mr-2" /> : <Download className="w-5 h-5 mr-2" />}
              {isDownloading ? 'Generating...' : 'Export Report'}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <GlassCard className="p-6">
            <h3 className="font-bold text-lg mb-6 text-gray-900 dark:text-white">Yield Performance</h3>
            <div className="h-72">
              <Bar data={barData} options={{ maintainAspectRatio: false }} />
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <h3 className="font-bold text-lg mb-6 text-gray-900 dark:text-white">Soil Health Radar</h3>
            <div className="h-72">
              <Radar data={radarData} options={{ maintainAspectRatio: false }} />
            </div>
          </GlassCard>

          <GlassCard className="col-span-1 lg:col-span-2 p-6">
            <h3 className="font-bold text-lg mb-6 text-gray-900 dark:text-white">Recent AI Predictions</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-gray-500 dark:text-gray-400">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-white/5 dark:text-gray-300">
                  <tr>
                    <th className="px-6 py-4 rounded-tl-xl">Date</th>
                    <th className="px-6 py-4">Zone</th>
                    <th className="px-6 py-4">Crop Type</th>
                    <th className="px-6 py-4">Analysis Type</th>
                    <th className="px-6 py-4">Finding</th>
                    <th className="px-6 py-4 rounded-tr-xl">Accuracy</th>
                  </tr>
                </thead>
                <tbody>
                  {predictions.map((row, i) => (
                    <tr key={row.id || i} className="bg-white dark:bg-transparent border-b border-gray-100 dark:border-white/5 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                      <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{row.date}</td>
                      <td className="px-6 py-4 font-semibold text-emerald-600 dark:text-emerald-400">{row.zone || 'Zone A'}</td>
                      <td className="px-6 py-4">{row.crop}</td>
                      <td className="px-6 py-4 text-xs font-semibold uppercase">{row.type}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                          row.status === 'healthy' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/20' :
                          row.status === 'warning' ? 'bg-amber-105 text-amber-600 dark:bg-amber-950/20' :
                          'bg-rose-100 text-rose-600 dark:bg-rose-950/20'
                        }`}>
                          {row.finding}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-leaf-green font-semibold">{row.acc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </GlassCard>
        </div>
      </div>

      {/* Standalone Printable Agricultural Report (Visible only during printing) */}
      <div id="print-report-container" className="hidden print:block p-8 bg-white text-gray-800 font-serif leading-relaxed text-sm">
        {/* Report Header */}
        <div className="border-b-4 border-emerald-700 pb-4 mb-6 flex justify-between items-end">
          <div>
            <h1 className="text-2xl font-bold text-emerald-800">CROP HEALTH & ANALYTICS REPORT</h1>
            <p className="text-xs text-gray-500 mt-1">Generated by CropSense AI Core Agronomic Diagnostic System</p>
          </div>
          <div className="text-right text-xs text-gray-600">
            <p><strong>Report Date:</strong> {new Date().toLocaleDateString('en-US', { dateStyle: 'long' })}</p>
            <p><strong>Farm Account:</strong> {user?.name || user?.username || 'Admin Farmer Account'}</p>
          </div>
        </div>

        {/* Section 1: Farm Layout Status Map */}
        <div className="mb-6">
          <h2 className="text-sm font-bold text-emerald-800 border-b border-gray-300 pb-1 mb-3 uppercase tracking-wider">I. Farm Zone Condition Matrix</h2>
          <table className="w-full text-xs text-left border-collapse border border-gray-300">
            <thead>
              <tr className="bg-gray-100 border-b border-gray-300 font-semibold">
                <th className="p-2.5 border-r border-gray-300">Zone ID</th>
                <th className="p-2.5 border-r border-gray-300">Field Name</th>
                <th className="p-2.5 border-r border-gray-300">Crop</th>
                <th className="p-2.5 border-r border-gray-300">Health Status</th>
                <th className="p-2.5 border-r border-gray-300">Telemetry (Moist / pH)</th>
                <th className="p-2.5">Active Concerns & Prescribed Actions</th>
              </tr>
            </thead>
            <tbody>
              {Object.keys(zoneStatus).map((zoneId) => {
                const zone = zoneStatus[zoneId];
                return (
                  <tr key={zoneId} className="border-b border-gray-300">
                    <td className="p-2.5 border-r border-gray-300 font-bold">{zoneId}</td>
                    <td className="p-2.5 border-r border-gray-300">{zone.name}</td>
                    <td className="p-2.5 border-r border-gray-300 font-bold">{zone.crop}</td>
                    <td className={`p-2.5 border-r border-gray-300 font-bold uppercase ${
                      zone.status === 'healthy' ? 'text-emerald-700' :
                      zone.status === 'warning' ? 'text-amber-600' : 'text-rose-700'
                    }`}>{zone.status}</td>
                    <td className="p-2.5 border-r border-gray-300">{zone.moisture}% / pH {zone.ph}</td>
                    <td className="p-2.5 text-xs text-gray-700">
                      {zone.status !== 'healthy' ? (
                        <><strong>{zone.disease}:</strong> {zone.remedy}</>
                      ) : (
                        <span className="text-gray-500">None. Optimal health.</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Section 2: Recent Diagnosis History */}
        <div className="mb-6">
          <h2 className="text-sm font-bold text-emerald-800 border-b border-gray-300 pb-1 mb-3 uppercase tracking-wider">II. Diagnostic Scans History</h2>
          <table className="w-full text-xs text-left border-collapse border border-gray-300">
            <thead>
              <tr className="bg-gray-100 border-b border-gray-300 font-semibold">
                <th className="p-2.5 border-r border-gray-300">Date</th>
                <th className="p-2.5 border-r border-gray-300">Zone</th>
                <th className="p-2.5 border-r border-gray-300">Crop</th>
                <th className="p-2.5 border-r border-gray-300">Type</th>
                <th className="p-2.5 border-r border-gray-300">Diagnostic Finding</th>
                <th className="p-2.5">Confidence</th>
              </tr>
            </thead>
            <tbody>
              {predictions.slice(0, 8).map((row, idx) => (
                <tr key={row.id || idx} className="border-b border-gray-300">
                  <td className="p-2.5 border-r border-gray-300">{row.date}</td>
                  <td className="p-2.5 border-r border-gray-300 font-bold">{row.zone || 'Zone A'}</td>
                  <td className="p-2.5 border-r border-gray-300">{row.crop}</td>
                  <td className="p-2.5 border-r border-gray-300 text-xs font-semibold uppercase">{row.type}</td>
                  <td className="p-2.5 border-r border-gray-300 font-bold">{row.finding}</td>
                  <td className="p-2.5 font-bold text-emerald-700">{row.acc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Section 3: Diagnostic Prescription Checklist */}
        <div className="mb-6">
          <h2 className="text-sm font-bold text-emerald-800 border-b border-gray-300 pb-1 mb-3 uppercase tracking-wider">III. Farm Prescriptions Checklist</h2>
          <div className="border border-gray-300 p-4 rounded bg-gray-50 text-xs space-y-3">
            <p className="font-semibold text-gray-700">Apply the following treatments to restore crop balances:</p>
            <div className="space-y-3">
              {Object.keys(zoneStatus).map((zoneId) => {
                const zone = zoneStatus[zoneId];
                if (zone.status === 'healthy') return null;
                return (
                  <div key={zoneId} className="flex gap-2 items-start border-b border-gray-200 pb-2 last:border-b-0">
                    <input type="checkbox" className="mt-1" />
                    <div>
                      <strong className="text-emerald-800 font-bold">[{zoneId}] {zone.name}</strong> (Crop: {zone.crop})
                      <p className="text-gray-600 mt-0.5"><strong>Remedy:</strong> {zone.remedy}</p>
                    </div>
                  </div>
                );
              })}
              {Object.keys(zoneStatus).every(z => zoneStatus[z].status === 'healthy') && (
                <p className="text-emerald-700 font-bold">✓ All zones are healthy. No active chemical or moisture prescriptions are required at this time.</p>
              )}
            </div>
          </div>
        </div>

        {/* Report Footer */}
        <div className="mt-16 pt-6 border-t border-gray-300 text-xs text-gray-500 flex justify-between">
          <p>CropSense AI Core - Agronomic Analytics Platform</p>
          <div className="text-right">
            <div className="w-40 border-b border-gray-400 h-8 mb-1 text-gray-400"></div>
            <p>Signed Inspector Stamp / Date</p>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};

export default Analytics;
