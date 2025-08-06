'use client';

import { useState, useCallback, useMemo } from 'react';
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  Node,
  Edge,
  Connection,
  addEdge,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader2 } from 'lucide-react';
import { EditableNode } from '@/components/workflow/EditableNode';

const initialNodes: Node[] = [];
const initialEdges: Edge[] = [];

interface QueryHistoryItem {
  id: string;
  query: string;
  timestamp: Date;
  issueType?: string;
}

export default function WorkflowQueryFlow() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [queryHistory, setQueryHistory] = useState<QueryHistoryItem[]>([]);
  
  const nodeTypes = useMemo(() => ({
    editableNode: EditableNode,
  }), []);

  const onConnect = useCallback(
    (params: Connection) => {
      setEdges((eds) => addEdge({ ...params, animated: true }, eds));
    },
    [setEdges]
  );

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/query', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query }),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch');
      }

      const data = await response.json();

      const queryId = `query-${Date.now()}`;
      const yPosition = nodes.length * 150 + 100;
      
      const queryNode: Node = {
        id: queryId,
        type: 'editableNode',
        position: { x: 50, y: yPosition },
        data: { 
          label: query,
          nodeType: 'query'
        },
      };

      const responseNode: Node = {
        id: `response-${Date.now()}`,
        type: 'editableNode',
        position: { x: 400, y: yPosition },
        data: {
          label: data.response_text,
          nodeType: 'response',
          issueType: data.issue_type,
          confidence: data.confidence_score,
        },
      };

      const allNodes = [queryNode, responseNode];
      const allEdges = [];
      
      const firstEdge: Edge = {
        id: `edge-${Date.now()}-0`,
        source: queryNode.id,
        target: responseNode.id,
        animated: true,
      };
      allEdges.push(firstEdge);
      
      if (data.field_questions && data.field_questions.length > 0) {
        let previousNodeId = responseNode.id;
        
        data.field_questions.forEach((fieldQuestion: any, index: number) => {
          const fieldNode: Node = {
            id: `field-${Date.now()}-${index}`,
            type: 'editableNode',
            position: { x: 400 + (index + 1) * 400, y: yPosition },
            data: {
              label: fieldQuestion.question,
              nodeType: 'field',
              fieldName: fieldQuestion.field_name,
              fieldType: fieldQuestion.field_type,
            },
          };
          
          allNodes.push(fieldNode);
          
          const fieldEdge: Edge = {
            id: `edge-${Date.now()}-${index + 1}`,
            source: previousNodeId,
            target: fieldNode.id,
            animated: true,
            label: `Step ${index + 1}`,
            labelStyle: { fontSize: '12px', fontWeight: 'bold' },
          };
          
          allEdges.push(fieldEdge);
          previousNodeId = fieldNode.id;
        });
      }

      setNodes((nds) => [...nds, ...allNodes]);
      setEdges((eds) => [...eds, ...allEdges]);
      
      setQueryHistory((prev) => [
        {
          id: queryId,
          query: query,
          timestamp: new Date(),
          issueType: data.issue_type,
        },
        ...prev,
      ]);
      
      setQuery('');
    } catch (error) {
      console.error('Error:', error);
      alert('Failed to process query. Make sure the server is running.');
    } finally {
      setLoading(false);
    }
  }, [query, setNodes, setEdges]);

  return (
    <div className="flex h-full w-full">
      <div className="w-80 border-r bg-background">
        <div className="p-4 border-b">
          <h2 className="text-lg font-semibold">Customer Query</h2>
        </div>
        <div className="p-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Textarea
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter customer query..."
              className="min-h-[120px] resize-none"
            />
            <Button 
              type="submit" 
              disabled={loading}
              className="w-full"
            >
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {loading ? 'Processing...' : 'Submit Query'}
            </Button>
          </form>
        </div>
        
        <div className="px-4 pb-2">
          <h3 className="text-sm font-medium text-muted-foreground mb-2">Query History</h3>
        </div>
        <ScrollArea className="h-[calc(100vh-350px)]">
          <div className="px-4 space-y-2">
            {queryHistory.length === 0 ? (
              <p className="text-sm text-muted-foreground">No queries yet</p>
            ) : (
              queryHistory.map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors cursor-pointer"
                >
                  <p className="text-sm font-medium break-words whitespace-pre-wrap">{item.query}</p>
                  <div className="flex items-center justify-between mt-1 gap-2">
                    <span className="text-xs text-muted-foreground truncate">
                      {item.issueType || 'Processing...'}
                    </span>
                    <span className="text-xs text-muted-foreground shrink-0">
                      {item.timestamp.toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </div>
      <div className="flex-1">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          fitView
          deleteKeyCode={['Delete', 'Backspace']}
        >
          <Controls />
          <MiniMap />
          <Background variant="dots" gap={12} size={1} />
        </ReactFlow>
      </div>
    </div>
  );
}