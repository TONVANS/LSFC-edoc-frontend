// src/components/views/dashboard/DashboardCharts.tsx
// Recharts-based charts for the dashboard. Loaded via next/dynamic from
// DashboardOverviewView so recharts stays out of the initial page bundle.
"use client";

import React from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip,
  ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import { tokens } from '@/lib/theme-tokens';

// Suppress Recharts width warning
if (typeof window !== 'undefined') {
  const _consoleWarn = console.warn.bind(console);
  console.warn = (...args: unknown[]) => {
    if (
      typeof args[0] === 'string' &&
      args[0].includes('width(-1) and height(-1)')
    ) {
      return;
    }
    _consoleWarn(...args);
  };
}

/** Custom Glass Tooltip for Charts */
const GlassTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/95 backdrop-blur-md border border-white/80 p-3.5 rounded-2xl shadow-xl font-lao min-w-[150px]">
        <p className="font-bold text-ink text-xs mb-1.5 pb-1 border-b border-slate-100">{label}</p>
        {payload.map((entry: any, index: number) => (
          <div key={index} className="flex items-center justify-between gap-3 text-xs py-0.5">
            <span className="text-ink-muted flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: entry.color || entry.fill }} />
              {entry.name}:
            </span>
            <span className="font-bold text-ink">{entry.value}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export function MonthlyGrowthChart({ data }: { data: Record<string, string | number>[] }) {
  return (
    <ResponsiveContainer width="100%" height="100%" minWidth={0}>
      <AreaChart data={data} margin={{ top: 15, right: 15, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="colorGrowth" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={tokens.primary} stopOpacity={0.4} />
            <stop offset="95%" stopColor={tokens.primary} stopOpacity={0.0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.06)" />
        <XAxis
          dataKey="month"
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 11, fill: tokens.inkMuted }}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 11, fill: tokens.inkMuted }}
          allowDecimals={false}
        />
        <RechartsTooltip content={<GlassTooltip />} />
        <Area
          type="monotone"
          dataKey="ຈຳນວນເອກະສານ"
          stroke={tokens.primary}
          strokeWidth={3}
          fillOpacity={1}
          fill="url(#colorGrowth)"
          dot={{ r: 4, fill: tokens.primary, strokeWidth: 0 }}
          activeDot={{ r: 7, stroke: '#FFFFFF', strokeWidth: 2 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function DocTypePieChart({ data }: { data: { value: number; color: string; [key: string]: unknown }[] }) {
  return (
    <ResponsiveContainer width="100%" height="100%" minWidth={0}>
      <PieChart>
        <Pie
          data={data}
          innerRadius={55}
          outerRadius={80}
          paddingAngle={4}
          dataKey="value"
          stroke="none"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Pie>
        <RechartsTooltip content={<GlassTooltip />} />
      </PieChart>
    </ResponsiveContainer>
  );
}
