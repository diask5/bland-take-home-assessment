"use client"

import { useParams } from "next/navigation"
import { AuthGuard } from "@/components/auth-guard";
import WorkflowQueryFlow from "@/components/WorkflowQueryFlow";
import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar"


export default function WorkflowAnalysis() {
    const params = useParams();
    const { workflowId } = params

    return (
        <AuthGuard requireAuth={true}>
            <SidebarProvider
                style={
                    {
                        "--sidebar-width": "calc(var(--spacing) * 72)",
                        "--header-height": "calc(var(--spacing) * 12)",
                    } as React.CSSProperties
                }
            >
                <AppSidebar variant="inset" />
                <SidebarInset>
                    <SiteHeader />
                    <div className="flex flex-1 flex-col h-[calc(100vh-var(--header-height))]">
                        {/* <div className="@container/main flex flex-1 flex-col p-4 lg:p-6"> */}
                            {/* <h1 className="text-2xl font-bold mb-4">Workflow Analysis - {workflowId}</h1> */}
                            <div className="flex-1 overflow-hidden">
                                <WorkflowQueryFlow />
                            </div>
                        {/* </div> */}
                    </div>
                </SidebarInset>
            </SidebarProvider>
        </AuthGuard>
    )
}