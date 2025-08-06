import {
    WorkflowDeliverable as IWorkflowDeliverable,
    WorkflowDeliverableSection,
    WorkflowDeliverableSectionContent
} from '../types';

export class WorkflowDeliverable<T extends WorkflowDeliverableSectionContent = WorkflowDeliverableSectionContent> 
    implements IWorkflowDeliverable<T> {
    
    id: string;
    name: string;
    description?: string;
    sections: Map<string, WorkflowDeliverableSection<T>>;
    status: 'draft' | 'in-progress' | 'completed' | 'archived';
    createdAt: Date;
    updatedAt: Date;
    completedAt?: Date;
    metadata?: Record<string, any>;

    constructor(data: Partial<IWorkflowDeliverable<T>> & { name: string }) {
        this.id = data.id || this.generateId();
        this.name = data.name;
        this.description = data.description;
        this.sections = data.sections || new Map();
        this.status = data.status || 'draft';
        this.createdAt = data.createdAt || new Date();
        this.updatedAt = data.updatedAt || new Date();
        this.completedAt = data.completedAt;
        this.metadata = data.metadata || {};
    }

    private generateId(): string {
        return `wd_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    addSection(section: Omit<WorkflowDeliverableSection<T>, 'createdAt' | 'updatedAt'>): void {
        const newSection: WorkflowDeliverableSection<T> = {
            ...section,
            createdAt: new Date(),
            updatedAt: new Date()
        };
        this.sections.set(section.id, newSection);
        this.updateTimestamp();
    }

    removeSection(sectionId: string): boolean {
        const deleted = this.sections.delete(sectionId);
        
        if (deleted) {
            this.updateTimestamp();
        }
        return deleted;
    }

    updateSection(sectionId: string, updates: Partial<WorkflowDeliverableSection<T>>): boolean {
        const section = this.sections.get(sectionId);
        
        if (section) {
            this.sections.set(sectionId, {
                ...section,
                ...updates,
                updatedAt: new Date()
            });
            this.updateTimestamp();
            return true;
        }
        return false;
    }

    getSortedSections(): WorkflowDeliverableSection<T>[] {
        return Array.from(this.sections.values()).sort((a, b) => a.order - b.order);
    }

    updateStatus(status: IWorkflowDeliverable<T>['status']): void {
        this.status = status;
        
        if (status === 'completed') {
            this.completedAt = new Date();
        }
        
        this.updateTimestamp();
    }

    isComplete(): boolean {
        return this.status === 'completed' && 
               Array.from(this.sections.values()).every(section => !section.isRequired || section.content.content.trim() !== '');
    }

    getRequiredSections(): WorkflowDeliverableSection<T>[] {
        return Array.from(this.sections.values()).filter(section => section.isRequired);
    }

    getHighlightedContent(): Array<{ sectionId: string; content: T }> {
        return Array.from(this.sections.entries())
            .filter(([_, section]) => section.content.highlight)
            .map(([sectionId, section]) => ({ 
                sectionId, 
                content: section.content 
            }));
    }

    private updateTimestamp(): void {
        this.updatedAt = new Date();
    }

    toJSON(): IWorkflowDeliverable<T> {
        return {
            id: this.id,
            name: this.name,
            description: this.description,
            sections: this.sections,
            status: this.status,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt,
            completedAt: this.completedAt,
            metadata: this.metadata
        };
    }
}