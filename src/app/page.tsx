'use client'

import { DashboardGrid } from '@/components/dashboard/DashboardGrid'
import { WidgetCard } from '@/components/dashboard/WidgetCard'
import { CrewWidget } from '@/components/dashboard/widgets/CrewWidget'
import { FaultsWidget } from '@/components/dashboard/widgets/FaultsWidget'
import { OrdersWidget } from '@/components/dashboard/widgets/OrdersWidget'
import { HandoverWidget } from '@/components/dashboard/widgets/HandoverWidget'
import { CalendarWidget } from '@/components/dashboard/widgets/CalendarWidget'
import { WorksWidget } from '@/components/dashboard/widgets/WorksWidget'
import { WeatherWidget } from '@/components/dashboard/widgets/WeatherWidget'

export default function DashboardPage() {
  return (
    <div className="p-0">
      <DashboardGrid>
        <div key="crew" className="group relative">
          <WidgetCard title="Crew Position" href="/crew" animationDelay={0}>
            <CrewWidget />
          </WidgetCard>
        </div>
        <div key="weather" className="group relative">
          <WidgetCard title="Weather" href="/weather" animationDelay={50}>
            <WeatherWidget />
          </WidgetCard>
        </div>
        <div key="faults" className="group relative">
          <WidgetCard title="Appliance Faults" href="/faults" animationDelay={100}>
            <FaultsWidget />
          </WidgetCard>
        </div>
        <div key="orders" className="group relative">
          <WidgetCard title="Station Orders" href="/orders" animationDelay={150}>
            <OrdersWidget />
          </WidgetCard>
        </div>
        <div key="handover" className="group relative">
          <WidgetCard title="Handover Notes" href="/handover" animationDelay={200}>
            <HandoverWidget />
          </WidgetCard>
        </div>
        <div key="calendar" className="group relative">
          <WidgetCard title="Calendar" href="/calendar" animationDelay={250}>
            <CalendarWidget />
          </WidgetCard>
        </div>
        <div key="works" className="group relative">
          <WidgetCard title="Works Requests" href="/works" animationDelay={300}>
            <WorksWidget />
          </WidgetCard>
        </div>
      </DashboardGrid>
    </div>
  )
}
