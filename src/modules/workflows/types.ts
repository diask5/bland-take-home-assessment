export interface WorkflowDeliverableSectionContent {
    id: string;
    content: string;
    highlight: boolean;
    highlightColor: string;
    order?: number;
    metadata?: Record<string, any>;
}

export interface WorkflowDeliverableSection<T extends WorkflowDeliverableSectionContent = WorkflowDeliverableSectionContent> {
    id: string;
    title: string;
    content: T;
    order: number;
    isRequired: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export interface WorkflowDeliverable<T extends WorkflowDeliverableSectionContent = WorkflowDeliverableSectionContent> {
    id: string;
    name: string;
    description?: string;
    sections: Map<string, WorkflowDeliverableSection<T>>;
    status: 'draft' | 'in-progress' | 'completed' | 'archived';
    createdAt: Date;
    updatedAt: Date;
    completedAt?: Date;
    metadata?: Record<string, any>;
}