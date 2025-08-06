import { Handle, Position } from '@xyflow/react';
import { useState, useEffect, useRef } from 'react';
import { Textarea } from '@/components/ui/textarea';

interface EditableNodeProps {
  data: {
    label: string;
    nodeType: 'query' | 'response' | 'field';
    issueType?: string;
    confidence?: number;
    fieldName?: string;
    fieldType?: string;
  };
  id: string;
}

export function EditableNode({ data, id }: EditableNodeProps) {
  const [text, setText] = useState(data.label);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [text]);

  const getNodeStyle = () => {
    switch (data.nodeType) {
      case 'query':
        return 'bg-blue-50 border-blue-300';
      case 'response':
        return 'bg-green-50 border-green-300';
      case 'field':
        return 'bg-orange-50 border-orange-300';
      default:
        return 'bg-gray-50 border-gray-300';
    }
  };

  return (
    <div className={`px-4 py-3 rounded-lg border-2 min-w-[300px] max-w-[500px] ${getNodeStyle()}`}>
      <Handle type="target" position={Position.Left} />
      
      {data.nodeType === 'response' && data.issueType && (
        <div className="text-sm font-semibold mb-2">{data.issueType}</div>
      )}
      
      {data.nodeType === 'field' && data.fieldName && (
        <div className="text-xs font-semibold text-blue-700 mb-1">
          {data.fieldName.replace(/_/g, ' ').toUpperCase()}
        </div>
      )}
      
      <Textarea
        ref={textareaRef}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
          }
        }}
        className="min-h-[20px] resize-none bg-white/80 overflow-hidden"
        style={{ height: 'auto' }}
      />
      
      {data.nodeType === 'response' && data.confidence !== undefined && (
        <div className="text-xs text-gray-600 mt-2">
          Confidence: {(data.confidence * 100).toFixed(1)}%
        </div>
      )}
      
      {/* {data.nodeType === 'field' && data.fieldType && (
        // <div className="text-xs text-gray-600 mt-2">
        //   Type: {data.fieldType}
        // </div>
      )} */}
      
      <Handle type="source" position={Position.Right} />
      {data.nodeType === 'field' && (
        <Handle 
          type="source" 
          position={Position.Bottom} 
          id="bottom"
        />
      )}
    </div>
  );
}