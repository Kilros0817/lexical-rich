'use client';

import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import { mergeRegister, $getNearestNodeOfType } from '@lexical/utils';
import {
  $getSelection,
  $isRangeSelection,
  $createParagraphNode,
  CAN_REDO_COMMAND,
  CAN_UNDO_COMMAND,
  COMMAND_PRIORITY_LOW,
  FORMAT_ELEMENT_COMMAND,
  FORMAT_TEXT_COMMAND,
  REDO_COMMAND,
  SELECTION_CHANGE_COMMAND,
  UNDO_COMMAND,
} from 'lexical';
import { $wrapNodes } from '@lexical/selection';
import {
  $insertList,
  $removeList,
  ListNode,
} from '@lexical/list';
import {
  $createHeadingNode,
  $isHeadingNode,
} from '@lexical/rich-text';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  MdUndo,
  MdRedo,
  MdFormatBold,
  MdFormatItalic,
  MdFormatUnderlined,
  MdFormatStrikethrough,
  MdFormatAlignLeft,
  MdFormatAlignCenter,
  MdFormatAlignRight,
  MdFormatAlignJustify,
  MdFormatListBulleted,
  MdFormatListNumbered,
} from 'react-icons/md';

function Divider() {
  return <div className="divider" />;
}

const iconSize = 20;

type BlockType = 'paragraph' | 'h1' | 'h2' | 'h3' | 'ul' | 'ol';

export default function ToolbarPlugin() {
  const [editor] = useLexicalComposerContext();
  const toolbarRef = useRef<HTMLDivElement>(null);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [isUnderline, setIsUnderline] = useState(false);
  const [isStrikethrough, setIsStrikethrough] = useState(false);
  const [blockType, setBlockType] = useState<BlockType>('paragraph');

  const $updateToolbar = useCallback(() => {
    const selection = $getSelection();
    if ($isRangeSelection(selection)) {
      setIsBold(selection.hasFormat('bold'));
      setIsItalic(selection.hasFormat('italic'));
      setIsUnderline(selection.hasFormat('underline'));
      setIsStrikethrough(selection.hasFormat('strikethrough'));
      const anchorNode = selection.anchor.getNode();
      const listNode = $getNearestNodeOfType(anchorNode, ListNode);
      if (listNode !== null) {
        setBlockType(listNode.getTag());
      } else {
        const element =
          anchorNode.getKey() === 'root'
            ? anchorNode
            : anchorNode.getTopLevelElementOrThrow();
        if ($isHeadingNode(element)) {
          const tag = element.getTag();
          setBlockType(
            tag === 'h1' || tag === 'h2' || tag === 'h3' ? tag : 'paragraph',
          );
        } else {
          setBlockType('paragraph');
        }
      }
    }
  }, []);

  const formatBulletList = useCallback(() => {
    editor.update(() => {
      if (blockType !== 'ul') {
        $insertList('bullet');
      } else {
        $removeList();
      }
    });
  }, [editor, blockType]);

  const formatNumberedList = useCallback(() => {
    editor.update(() => {
      if (blockType !== 'ol') {
        $insertList('number');
      } else {
        $removeList();
      }
    });
  }, [editor, blockType]);

  const formatHeading = useCallback(
    (tag: 'h1' | 'h2' | 'h3') => {
      if (blockType === tag) return;
      editor.update(() => {
        const selection = $getSelection();
        if ($isRangeSelection(selection)) {
          $wrapNodes(selection, () => $createHeadingNode(tag));
        }
      });
    },
    [editor, blockType],
  );

  const formatParagraph = useCallback(() => {
    if (blockType === 'paragraph') return;
    editor.update(() => {
      if (blockType === 'ul' || blockType === 'ol') {
        $removeList();
      } else {
        const selection = $getSelection();
        if ($isRangeSelection(selection)) {
          $wrapNodes(selection, () => $createParagraphNode());
        }
      }
    });
  }, [editor, blockType]);

  useEffect(() => {
    return mergeRegister(
      editor.registerUpdateListener(({ editorState }) => {
        editorState.read(
          () => {
            $updateToolbar();
          },
          { editor },
        );
      }),
      editor.registerCommand(
        SELECTION_CHANGE_COMMAND,
        () => {
          $updateToolbar();
          return false;
        },
        COMMAND_PRIORITY_LOW,
      ),
      editor.registerCommand(
        CAN_UNDO_COMMAND,
        (payload) => {
          setCanUndo(payload);
          return false;
        },
        COMMAND_PRIORITY_LOW,
      ),
      editor.registerCommand(
        CAN_REDO_COMMAND,
        (payload) => {
          setCanRedo(payload);
          return false;
        },
        COMMAND_PRIORITY_LOW,
      ),
    );
  }, [editor, $updateToolbar]);

  return (
    <div className="toolbar" ref={toolbarRef}>
      <button
        disabled={!canUndo}
        onClick={() => {
          editor.dispatchCommand(UNDO_COMMAND, undefined);
        }}
        className="toolbar-item spaced"
        aria-label="Undo"
      >
        <MdUndo size={iconSize} className="toolbar-icon" />
      </button>
      <button
        disabled={!canRedo}
        onClick={() => {
          editor.dispatchCommand(REDO_COMMAND, undefined);
        }}
        className="toolbar-item"
        aria-label="Redo"
      >
        <MdRedo size={iconSize} className="toolbar-icon" />
      </button>
      <Divider />
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={formatParagraph}
        className={'toolbar-item spaced ' + (blockType === 'paragraph' ? 'active' : '')}
        aria-label="Normal"
      >
        <span className="toolbar-heading-text">Normal</span>
      </button>
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => formatHeading('h1')}
        className={'toolbar-item spaced ' + (blockType === 'h1' ? 'active' : '')}
        aria-label="Heading 1"
      >
        <span className="toolbar-heading-text">H1</span>
      </button>
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => formatHeading('h2')}
        className={'toolbar-item spaced ' + (blockType === 'h2' ? 'active' : '')}
        aria-label="Heading 2"
      >
        <span className="toolbar-heading-text">H2</span>
      </button>
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => formatHeading('h3')}
        className={'toolbar-item spaced ' + (blockType === 'h3' ? 'active' : '')}
        aria-label="Heading 3"
      >
        <span className="toolbar-heading-text">H3</span>
      </button>
      <Divider />
      <button
        onClick={() => {
          editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'bold');
        }}
        className={'toolbar-item spaced ' + (isBold ? 'active' : '')}
        aria-label="Format Bold"
      >
        <MdFormatBold size={iconSize} className="toolbar-icon" />
      </button>
      <button
        onClick={() => {
          editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'italic');
        }}
        className={'toolbar-item spaced ' + (isItalic ? 'active' : '')}
        aria-label="Format Italics"
      >
        <MdFormatItalic size={iconSize} className="toolbar-icon" />
      </button>
      <button
        onClick={() => {
          editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'underline');
        }}
        className={'toolbar-item spaced ' + (isUnderline ? 'active' : '')}
        aria-label="Format Underline"
      >
        <MdFormatUnderlined size={iconSize} className="toolbar-icon" />
      </button>
      <button
        onClick={() => {
          editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'strikethrough');
        }}
        className={'toolbar-item spaced ' + (isStrikethrough ? 'active' : '')}
        aria-label="Format Strikethrough"
      >
        <MdFormatStrikethrough size={iconSize} className="toolbar-icon" />
      </button>
      <Divider />
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={formatBulletList}
        className={'toolbar-item spaced ' + (blockType === 'ul' ? 'active' : '')}
        aria-label="Bullet List"
      >
        <MdFormatListBulleted size={iconSize} className="toolbar-icon" />
      </button>
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={formatNumberedList}
        className={'toolbar-item spaced ' + (blockType === 'ol' ? 'active' : '')}
        aria-label="Numbered List"
      >
        <MdFormatListNumbered size={iconSize} className="toolbar-icon" />
      </button>
      <Divider />
      <button
        onClick={() => {
          editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, 'left');
        }}
        className="toolbar-item spaced"
        aria-label="Left Align"
      >
        <MdFormatAlignLeft size={iconSize} className="toolbar-icon" />
      </button>
      <button
        onClick={() => {
          editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, 'center');
        }}
        className="toolbar-item spaced"
        aria-label="Center Align"
      >
        <MdFormatAlignCenter size={iconSize} className="toolbar-icon" />
      </button>
      <button
        onClick={() => {
          editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, 'right');
        }}
        className="toolbar-item spaced"
        aria-label="Right Align"
      >
        <MdFormatAlignRight size={iconSize} className="toolbar-icon" />
      </button>
      <button
        onClick={() => {
          editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, 'justify');
        }}
        className="toolbar-item"
        aria-label="Justify Align"
      >
        <MdFormatAlignJustify size={iconSize} className="toolbar-icon" />
      </button>
    </div>
  );
}
