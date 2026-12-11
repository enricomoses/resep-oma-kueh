'use client';

import Link from 'next/link';
import { Fragment, type ReactNode, useMemo } from 'react';

import { cn } from '@/utils';
import {
  type MarkdownBlockNode,
  type MarkdownInlineNode,
  parseChatMarkdown,
} from '@/utils/chat-markdown';

interface AskOmaMarkdownProps {
  content: string;
  className?: string;
}

function renderInlineNodes(
  nodes: readonly MarkdownInlineNode[],
  keyPrefix: string,
): ReactNode[] {
  return nodes.map((node, index) => {
    const key = `${keyPrefix}-${index}`;
    switch (node.type) {
      case 'text':
        return <Fragment key={key}>{node.value}</Fragment>;
      case 'break':
        return <br key={key} />;
      case 'code':
        return (
          <code key={key} className="chat-md-inline-code">
            {node.value}
          </code>
        );
      case 'strong':
        return (
          <strong key={key} className="chat-md-strong">
            {renderInlineNodes(node.children, key)}
          </strong>
        );
      case 'em':
        return (
          <em key={key} className="chat-md-em">
            {renderInlineNodes(node.children, key)}
          </em>
        );
      case 'del':
        return (
          <del key={key} className="chat-md-del">
            {renderInlineNodes(node.children, key)}
          </del>
        );
      case 'link':
        return node.external ? (
          <a
            key={key}
            href={node.href}
            target="_blank"
            rel="noopener noreferrer"
            className="chat-md-link"
          >
            {renderInlineNodes(node.children, key)}
          </a>
        ) : (
          <Link key={key} href={node.href} className="chat-md-link">
            {renderInlineNodes(node.children, key)}
          </Link>
        );
    }
  });
}

function renderBlockNodes(
  blocks: readonly MarkdownBlockNode[],
  keyPrefix: string,
): ReactNode[] {
  return blocks.map((block, index) => {
    const key = `${keyPrefix}-b${index}`;
    switch (block.type) {
      case 'paragraph':
        return (
          <p key={key} className="chat-md-p">
            {renderInlineNodes(block.children, key)}
          </p>
        );
      case 'heading': {
        const headingClass = cn(
          'chat-md-heading',
          `chat-md-heading--${block.level}`,
        );
        const content = renderInlineNodes(block.children, key);
        if (block.level === 1) {
          return (
            <h3 key={key} className={headingClass}>
              {content}
            </h3>
          );
        }
        if (block.level === 2) {
          return (
            <h4 key={key} className={headingClass}>
              {content}
            </h4>
          );
        }
        if (block.level === 3) {
          return (
            <h5 key={key} className={headingClass}>
              {content}
            </h5>
          );
        }
        return (
          <h6 key={key} className={headingClass}>
            {content}
          </h6>
        );
      }
      case 'list': {
        const ListTag = block.ordered ? 'ol' : 'ul';
        return (
          <ListTag
            key={key}
            className={cn(
              'chat-md-list',
              block.ordered
                ? 'chat-md-list--ordered'
                : 'chat-md-list--unordered',
            )}
          >
            {block.items.map((itemNodes, itemIndex) => (
              <li key={`${key}-li${itemIndex}`} className="chat-md-list-item">
                {renderInlineNodes(itemNodes, `${key}-li${itemIndex}`)}
              </li>
            ))}
          </ListTag>
        );
      }
      case 'blockquote':
        return (
          <blockquote key={key} className="chat-md-blockquote">
            {renderBlockNodes(block.children, key)}
          </blockquote>
        );
      case 'code':
        return (
          <pre key={key} className="chat-md-pre">
            <code
              className="chat-md-code"
              data-lang={block.language ?? undefined}
            >
              {block.value}
            </code>
          </pre>
        );
      case 'hr':
        return <hr key={key} className="chat-md-hr" />;
      case 'table':
        return (
          <div key={key} className="chat-md-table-wrap">
            <table className="chat-md-table">
              <thead>
                <tr>
                  {block.headers.map((cell, cellIdx) => (
                    <th key={`${key}-th${cellIdx}`} className="chat-md-th">
                      {renderInlineNodes(cell, `${key}-th${cellIdx}`)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, rowIdx) => (
                  <tr key={`${key}-tr${rowIdx}`}>
                    {row.map((cell, cellIdx) => (
                      <td
                        key={`${key}-td${rowIdx}-${cellIdx}`}
                        className="chat-md-td"
                      >
                        {renderInlineNodes(
                          cell,
                          `${key}-td${rowIdx}-${cellIdx}`,
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
    }
  });
}

export function AskOmaMarkdown({ content, className }: AskOmaMarkdownProps) {
  const blocks = useMemo(() => parseChatMarkdown(content), [content]);

  return (
    <div className={cn('chat-markdown', className)}>
      {renderBlockNodes(blocks, 'md')}
    </div>
  );
}
