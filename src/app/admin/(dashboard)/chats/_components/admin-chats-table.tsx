'use client';

import { ArrowUpRight } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { AdminChatListItem } from '@/types/admin-chats';
import { cn } from '@/utils';

interface AdminChatsTableProps {
  items: readonly AdminChatListItem[];
  selectedChatId: string | null;
  onSelectChat: (id: string) => void;
  className?: string;
}

export function AdminChatsTable({
  items,
  selectedChatId,
  onSelectChat,
  className,
}: AdminChatsTableProps) {
  return (
    <Card tone="surface" className={cn('admin-chats-table-card', className)}>
      <div className="admin-chats-table-scroll">
        <table className="admin-chats-table">
          <caption className="sr-only">
            Daftar log percakapan pengunjung dan jawaban AI Ask Oma
          </caption>
          <colgroup>
            <col className="admin-chats-col-question" />
            <col className="admin-chats-col-answer" />
            <col className="admin-chats-col-action" />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">Pertanyaan User</th>
              <th scope="col">Jawaban AI (Ask Oma)</th>
              <th scope="col" className="admin-chats-th-action">
                Detail
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => {
              const isSelected = selectedChatId === item.id;
              return (
                <tr
                  key={item.id}
                  data-selected={isSelected ? 'true' : undefined}
                  className="admin-chats-table-row"
                  onClick={() => {
                    const selection = window.getSelection();
                    if (selection && selection.toString().length > 0) return;
                    onSelectChat(item.id);
                  }}
                >
                  <td
                    data-label="Pertanyaan User"
                    className="admin-chats-td-question"
                  >
                    <p
                      className="admin-chats-cell-text admin-chats-cell-text--question"
                      title={item.userMessagePreview}
                    >
                      {item.userMessagePreview}
                    </p>
                  </td>
                  <td
                    data-label="Jawaban AI (Ask Oma)"
                    className="admin-chats-td-answer"
                  >
                    <p
                      className="admin-chats-cell-text admin-chats-cell-text--answer"
                      title={item.assistantResponsePreview}
                    >
                      {item.assistantResponsePreview}
                    </p>
                  </td>
                  <td className="admin-chats-td-action">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      className="admin-chats-detail-trigger"
                      aria-label={`Lihat detail percakapan: ${item.userMessagePreview}`}
                      onClick={(event) => {
                        event.stopPropagation();
                        onSelectChat(item.id);
                      }}
                    >
                      <span>Lihat Detail</span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
