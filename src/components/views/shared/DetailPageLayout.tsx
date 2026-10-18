import React from 'react';
import StorageBreadcrumb, { BreadcrumbItem } from './StorageBreadcrumb';

export interface ParentInfoItem {
  label: string;
  value: string | React.ReactNode;
  icon?: React.ReactNode;
}

interface DetailPageLayoutProps {
  breadcrumbs: BreadcrumbItem[];
  icon: React.ReactNode;
  title: string | React.ReactNode;
  entityCode?: string;
  subtitle?: string;
  parentInfo?: ParentInfoItem[];
  actionButtons?: React.ReactNode;
  statusBadge?: React.ReactNode;
  filterSection?: React.ReactNode;
  createButton?: React.ReactNode;
  children: React.ReactNode;
  isLoading?: boolean;
}

export default function DetailPageLayout({
  breadcrumbs,
  icon,
  title,
  entityCode,
  subtitle,
  parentInfo = [],
  actionButtons,
  statusBadge,
  filterSection,
  createButton,
  children,
  isLoading
}: DetailPageLayoutProps) {
  return (
    <div className="p-0 sm:p-8 lg:p-12 max-w-[1600px] mx-auto min-h-full animate-in fade-in slide-in-from-bottom-8 duration-700 ease-out font-lao">
      {/* Breadcrumb */}
      <StorageBreadcrumb items={breadcrumbs} />

      {/* Detail Card (Level 1 Glass) */}
      <div className="p-4 sm:p-6 lg:p-8 mb-6 sm:mb-8 relative overflow-hidden bg-white/40 backdrop-blur-2xl border border-white/60 rounded-[32px] shadow-glass">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-[80px] -z-10 pointer-events-none translate-x-1/3 -translate-y-1/3"></div>
        
        {isLoading ? (
          <div className="flex justify-center items-center py-10">
            <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {/* Header: Icon, Title, Status, Action Buttons */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="flex items-center gap-4 sm:gap-5 min-w-0">
                <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-[20px] bg-linear-to-br from-white/90 to-white/50 backdrop-blur-2xl shadow-primary-sm border border-white flex items-center justify-center shrink-0 transition-all hover:scale-105 hover:rotate-3 duration-500 ease-out relative group">
                  <div className="absolute inset-0 bg-primary/5 rounded-[20px] opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  <div className="text-primary [&>svg]:w-8 [&>svg]:h-8 relative z-10">
                    {icon}
                  </div>
                </div>
                <div className="flex flex-col justify-center min-w-0">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    {entityCode && (
                      <span className="font-mono bg-white/80 text-primary px-2.5 py-1 rounded-xl text-[14px] border border-primary/20 shadow-sm font-bold tracking-wider">
                        {entityCode}
                      </span>
                    )}
                    <h1 className="text-xl sm:text-2xl font-bold text-slate-800 tracking-tight break-words md:truncate">
                      {title}
                    </h1>
                  </div>
                  {subtitle && (
                    <p className="text-slate-500 font-medium text-[15px] mt-1.5 tracking-wide line-clamp-2 md:line-clamp-1">
                      {subtitle}
                    </p>
                  )}
                </div>
              </div>
              
              {/* Action Buttons */}
              {actionButtons && (
                <div className="flex items-center gap-2 shrink-0">
                  {actionButtons}
                </div>
              )}
            </div>

            {/* Parent Info Grid */}
            {parentInfo.length > 0 && (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-2">
                {parentInfo.map((info, idx) => (
                  <div key={idx} className="p-3 sm:p-4 flex flex-col gap-1.5 min-w-0 transition-all duration-300 bg-white/50 backdrop-blur-md rounded-2xl border border-white/80 shadow-sm hover:bg-white/70 hover:shadow-md">
                    <div className="flex items-center gap-2 text-slate-500 text-[13px] font-medium tracking-wide">
                      {info.icon && <span className="text-slate-400 [&>svg]:w-4 [&>svg]:h-4">{info.icon}</span>}
                      <span>{info.label}</span>
                    </div>
                    <div className="text-slate-800 font-bold text-[15px] break-words sm:truncate leading-relaxed">
                      {info.value || <span className="text-slate-300 italic">-</span>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Child Table Section (Level 2 Glass) */}
      <div className="p-2 sm:p-6 lg:p-8 relative overflow-hidden bg-white/40 backdrop-blur-3xl rounded-[24px] border border-white/60 shadow-glass">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-[80px] -z-10 pointer-events-none translate-x-1/3 -translate-y-1/3"></div>
        
        {/* Header and Filter */}
        <div className="flex flex-col gap-6 mb-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 w-full">
            {filterSection && (
              <div className="w-full flex-1">
                {filterSection}
              </div>
            )}
            
            {createButton && (
              <div className="shrink-0 w-full md:w-auto flex justify-end">
                {createButton}
              </div>
            )}
          </div>
        </div>

        {/* Table / List */}
        <div className="w-full">
          {children}
        </div>
      </div>
    </div>
  );
}
