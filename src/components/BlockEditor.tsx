import React, { useState, useRef } from 'react'
import styled from 'styled-components'
import {
  Type,
  List,
  Lightbulb,
  Target,
  Plus,
  GripVertical,
  Clock,
  Trash2
} from 'lucide-react'
import { Task, BlockType } from '../types'

const EditorContainer = styled.div`
  max-width: 800px;
  margin: 0 auto;
`

const Block = styled.div<{ selected?: boolean }>`
  position: relative;
  display: flex;
  align-items: flex-start;
  padding: ${props => props.theme.spacing.sm};
  margin: ${props => props.theme.spacing.xs} 0;
  border-radius: ${props => props.theme.borderRadius.md};
  transition: all 0.2s ease;
  border: 2px solid transparent;

  &:hover {
    background-color: ${props => props.theme.colors.backgroundSecondary};
  }

  ${props => props.selected && `
    background-color: ${props.theme.colors.primaryLight};
    border-color: ${props.theme.colors.primary};
  `}

  .block-handle {
    opacity: 0;
    margin-right: ${props => props.theme.spacing.sm};
    cursor: grab;
    color: ${props => props.theme.colors.textTertiary};

    &:hover {
      color: ${props => props.theme.colors.textSecondary};
    }
  }

  &:hover .block-handle {
    opacity: 1;
  }
`

const BlockContent = styled.div`
  flex: 1;
  min-height: 24px;
`

const BlockInput = styled.div`
  outline: none;
  white-space: pre-wrap;
  word-wrap: break-word;
  min-height: 24px;
  line-height: 1.5;

  &[data-placeholder]:empty::before {
    content: attr(data-placeholder);
    color: ${props => props.theme.colors.textTertiary};
    font-style: italic;
    pointer-events: none;
  }
`

const BlockTypeIcon = styled.div`
  margin-right: ${props => props.theme.spacing.sm};
  color: ${props => props.theme.colors.primary};
  display: flex;
  align-items: center;
`

const BlockActions = styled.div`
  display: flex;
  align-items: center;
  margin-left: ${props => props.theme.spacing.sm};
  opacity: 0;
  transition: opacity 0.2s ease;

  ${Block}:hover & {
    opacity: 1;
  }
`

const ActionButton = styled.button`
  padding: ${props => props.theme.spacing.xs};
  border-radius: ${props => props.theme.borderRadius.sm};
  color: ${props => props.theme.colors.textTertiary};
  transition: all 0.2s ease;

  &:hover {
    color: ${props => props.theme.colors.error};
    background-color: ${props => props.theme.colors.error}20;
  }
`

const TimeBadge = styled.div`
  display: inline-flex;
  align-items: center;
  padding: ${props => props.theme.spacing.xs} ${props => props.theme.spacing.sm};
  background-color: ${props => props.theme.colors.primaryLight};
  color: ${props => props.theme.colors.primary};
  border-radius: ${props => props.theme.borderRadius.sm};
  font-size: ${props => props.theme.fontSize.sm};
  font-weight: ${props => props.theme.fontWeight.medium};
  margin-left: ${props => props.theme.spacing.sm};

  svg {
    margin-right: ${props => props.theme.spacing.xs};
  }
`

const SlashMenu = styled.div`
  position: absolute;
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  box-shadow: ${props => props.theme.shadows.lg};
  z-index: 1000;
  max-height: 200px;
  overflow-y: auto;
  min-width: 200px;
`

const SlashMenuItem = styled.div<{ selected?: boolean }>`
  display: flex;
  align-items: center;
  padding: ${props => props.theme.spacing.sm} ${props => props.theme.spacing.md};
  cursor: pointer;
  transition: all 0.2s ease;

  ${props => props.selected && `
    background-color: ${props.theme.colors.primaryLight};
  `}

  &:hover {
    background-color: ${props => props.theme.colors.backgroundSecondary};
  }

  svg {
    margin-right: ${props => props.theme.spacing.sm};
    color: ${props => props.theme.colors.primary};
  }
`

const blockTypes: BlockType[] = [
  { type: 'heading', label: 'Heading', icon: 'H', placeholder: 'Heading...' },
  { type: 'task', label: 'Task', icon: '📝', placeholder: 'Task name...' },
  { type: 'step', label: 'Sub-step', icon: '•', placeholder: 'Sub-step...' },
  { type: 'fact', label: 'Fact', icon: '💡', placeholder: 'Interesting fact...' },
  { type: 'motivation', label: 'Motivation', icon: '🎯', placeholder: 'Motivational message...' },
  { type: 'text', label: 'Text', icon: '📄', placeholder: 'Write something...' }
]

interface BlockEditorProps {
  tasks: Task[]
  onTasksChange: (tasks: Task[]) => void
  onBlockSelect?: (taskId: string) => void
  selectedBlockId?: string
}

const BlockEditor: React.FC<BlockEditorProps> = ({
  tasks,
  onTasksChange,
  onBlockSelect,
  selectedBlockId
}) => {
  const [slashMenu, setSlashMenu] = useState<{
    visible: boolean
    position: { x: number; y: number }
    query: string
    selectedIndex: number
  }>({
    visible: false,
    position: { x: 0, y: 0 },
    query: '',
    selectedIndex: 0
  })

  const editorRef = useRef<HTMLDivElement>(null)

  const handleBlockChange = (taskId: string, content: string) => {
    const updatedTasks = tasks.map(task =>
      task.id === taskId ? { ...task, content, updatedAt: new Date() } : task
    )
    onTasksChange(updatedTasks)
  }

  const handleBlockKeyDown = (e: React.KeyboardEvent, taskId: string) => {
    const currentTask = tasks.find(t => t.id === taskId)
    if (!currentTask) return

    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()

      if (slashMenu.visible) {
        // Handle slash menu selection
        const filteredTypes = getFilteredBlockTypes()
        const selectedType = filteredTypes[slashMenu.selectedIndex]
        if (selectedType) {
          createNewBlock(selectedType.type, taskId)
          setSlashMenu(prev => ({ ...prev, visible: false }))
        }
      } else {
        // Create new block of same type
        createNewBlock(currentTask.type, taskId)
      }
    } else if (e.key === '/' && !slashMenu.visible) {
      // Show slash menu
      const rect = (e.target as HTMLElement).getBoundingClientRect()
      setSlashMenu({
        visible: true,
        position: { x: rect.left, y: rect.bottom },
        query: '',
        selectedIndex: 0
      })
    } else if (slashMenu.visible) {
      if (e.key === 'Escape') {
        setSlashMenu(prev => ({ ...prev, visible: false }))
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSlashMenu(prev => ({
          ...prev,
          selectedIndex: Math.min(prev.selectedIndex + 1, getFilteredBlockTypes().length - 1)
        }))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSlashMenu(prev => ({
          ...prev,
          selectedIndex: Math.max(prev.selectedIndex - 1, 0)
        }))
      }
    } else if (e.key === 'Backspace') {
      const target = e.target as HTMLElement
      if (target.textContent === '' && tasks.length > 1) {
        e.preventDefault()
        deleteBlock(taskId)
      }
    }
  }

  const handleBlockInput = (e: React.FormEvent, taskId: string) => {
    const content = (e.target as HTMLElement).textContent || ''
    handleBlockChange(taskId, content)

    // Update slash menu query
    if (slashMenu.visible && content.startsWith('/')) {
      const query = content.slice(1).toLowerCase()
      setSlashMenu(prev => ({
        ...prev,
        query,
        selectedIndex: 0
      }))
    }
  }

  const createNewBlock = (type: Task['type'], afterTaskId: string) => {
    const newTask: Task = {
      id: crypto.randomUUID(),
      type,
      content: '',
      createdAt: new Date(),
      updatedAt: new Date()
    }

    const taskIndex = tasks.findIndex(t => t.id === afterTaskId)
    const updatedTasks = [...tasks]
    updatedTasks.splice(taskIndex + 1, 0, newTask)
    onTasksChange(updatedTasks)

    // Focus the new block
    setTimeout(() => {
      const newBlock = document.querySelector(`[data-task-id="${newTask.id}"]`) as HTMLElement
      if (newBlock) {
        newBlock.focus()
      }
    }, 0)
  }

  const deleteBlock = (taskId: string) => {
    const updatedTasks = tasks.filter(t => t.id !== taskId)
    onTasksChange(updatedTasks)

    // Focus previous block
    const taskIndex = tasks.findIndex(t => t.id === taskId)
    if (taskIndex > 0) {
      setTimeout(() => {
        const prevBlock = document.querySelector(`[data-task-id="${tasks[taskIndex - 1].id}"]`) as HTMLElement
        if (prevBlock) {
          prevBlock.focus()
        }
      }, 0)
    }
  }

  const getFilteredBlockTypes = () => {
    if (!slashMenu.query) return blockTypes
    return blockTypes.filter(type =>
      type.label.toLowerCase().includes(slashMenu.query) ||
      type.type.toLowerCase().includes(slashMenu.query)
    )
  }

  const getBlockIcon = (type: Task['type']) => {
    switch (type) {
      case 'heading': return <Type size={16} />
      case 'task': return <List size={16} />
      case 'step': return <List size={16} />
      case 'fact': return <Lightbulb size={16} />
      case 'motivation': return <Target size={16} />
      case 'text': return <Type size={16} />
      default: return <Type size={16} />
    }
  }

  const getBlockPlaceholder = (type: Task['type']) => {
    const blockType = blockTypes.find(bt => bt.type === type)
    return blockType?.placeholder || 'Type something...'
  }

  return (
    <EditorContainer ref={editorRef}>
      {tasks.map((task) => (
        <Block
          key={task.id}
          selected={selectedBlockId === task.id}
          onClick={() => onBlockSelect?.(task.id)}
        >
          <div className="block-handle">
            <GripVertical size={14} />
          </div>

          <BlockTypeIcon>
            {getBlockIcon(task.type)}
          </BlockTypeIcon>

          <BlockContent>
            <BlockInput
              contentEditable
              data-task-id={task.id}
              data-placeholder={getBlockPlaceholder(task.type)}
              onInput={(e) => handleBlockInput(e, task.id)}
              onKeyDown={(e) => handleBlockKeyDown(e, task.id)}
              suppressContentEditableWarning={true}
            >
              {task.content}
            </BlockInput>

            {task.time && (
              <TimeBadge>
                <Clock size={12} />
                {task.time} min
              </TimeBadge>
            )}
          </BlockContent>

          <BlockActions>
            <ActionButton onClick={() => deleteBlock(task.id)}>
              <Trash2 size={14} />
            </ActionButton>
          </BlockActions>
        </Block>
      ))}

      {slashMenu.visible && (
        <SlashMenu
          style={{
            left: slashMenu.position.x,
            top: slashMenu.position.y
          }}
        >
          {getFilteredBlockTypes().map((type, index) => (
            <SlashMenuItem
              key={type.type}
              selected={index === slashMenu.selectedIndex}
              onClick={() => {
                // Find the current block and create new block after it
                const currentBlock = document.activeElement?.closest('[data-task-id]') as HTMLElement
                const taskId = currentBlock?.getAttribute('data-task-id')
                if (taskId) {
                  createNewBlock(type.type, taskId)
                  setSlashMenu(prev => ({ ...prev, visible: false }))
                }
              }}
            >
              <span style={{ fontSize: '16px', marginRight: '8px' }}>{type.icon}</span>
              {type.label}
            </SlashMenuItem>
          ))}
        </SlashMenu>
      )}

      {tasks.length === 0 && (
        <Block>
          <BlockTypeIcon>
            <Plus size={16} />
          </BlockTypeIcon>
          <BlockContent>
            <BlockInput
              contentEditable
              data-placeholder="Type / to add your first block..."
              onKeyDown={(e) => {
                if (e.key === '/' || e.key === 'Enter') {
                  e.preventDefault()
                  const newTask: Task = {
                    id: crypto.randomUUID(),
                    type: 'heading',
                    content: '',
                    createdAt: new Date(),
                    updatedAt: new Date()
                  }
                  onTasksChange([newTask])
                  setTimeout(() => {
                    const newBlock = document.querySelector(`[data-task-id="${newTask.id}"]`) as HTMLElement
                    if (newBlock) newBlock.focus()
                  }, 0)
                }
              }}
              suppressContentEditableWarning={true}
            />
          </BlockContent>
        </Block>
      )}
    </EditorContainer>
  )
}

export default BlockEditor
