import {
  AssistantRuntimeProvider,
  useLocalRuntime,
  ThreadPrimitive,
  MessagePrimitive,
  ComposerPrimitive,
} from "@assistant-ui/react";
import { useMessage, useThreadRuntime } from "@assistant-ui/react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { SupportedModel } from "../App";
import { useSupabaseRuntime } from "../lib/useSupabaseRuntime";
import { Accordion } from "@mantine/core";
import { useState } from "react";
import { IconCopy, IconCheck, IconRefresh, IconPlayerStop } from "@tabler/icons-react";

interface ChatInterfaceProps {
  model: SupportedModel;
}

export default function ChatInterface({ model }: ChatInterfaceProps) {
  const supabaseUrl =
    import.meta.env.VITE_SUPABASE_URL || "http://127.0.0.1:54321";
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "";

  const adapter = useSupabaseRuntime({
    model,
    supabaseUrl,
    supabaseAnonKey,
  });

  const runtime = useLocalRuntime(adapter);

  return (
    <AssistantRuntimeProvider runtime={runtime}>
      <div className="flex flex-col h-full p-0 pt-16">
        <div className="flex-1 flex flex-col overflow-hidden">
          <ThreadPrimitive.Root className="flex flex-col h-full bg-transparent">
            <ThreadPrimitive.Viewport className="flex-1 overflow-y-auto px-6 py-4 scrollbar-custom flex flex-col">
              <ThreadPrimitive.Empty>
                <div className="flex items-center justify-center h-full text-center">
                  <h2 className="m-0 text-slate-100 text-3xl font-medium">Where should we begin?</h2>
                </div>
              </ThreadPrimitive.Empty>

              <ThreadPrimitive.Messages
                components={{
                  UserMessage: () => (
                    <MessagePrimitive.Root className="mb-4 animate-[fadeIn_0.3s_ease-in]">
                      <div className="flex justify-end">
                        <div className="max-w-[85%] p-4 bg-linear-to-br from-blue-500 to-blue-600 text-white rounded-xl rounded-br-sm leading-relaxed wrap-break-word">
                          <MessagePrimitive.Content />
                        </div>
                      </div>
                    </MessagePrimitive.Root>
                  ),
                  AssistantMessage: () => {
                    const AssistantMessageContent = () => {
                      const message = useMessage();
                      const threadRuntime = useThreadRuntime();
                      const [copied, setCopied] = useState(false);

                      const handleCopy = () => {
                        const textParts = message.content
                          .filter((part) => part.type === "text")
                          .map((part) => (part as { text: string }).text)
                          .join("\n");
                        
                        navigator.clipboard.writeText(textParts).then(() => {
                          setCopied(true);
                          setTimeout(() => setCopied(false), 2000);
                        });
                      };

                      const handleRegenerate = () => {
                        if (message.parentId) {
                          threadRuntime.startRun(message.parentId);
                        }
                      };

                      const isComplete = message.status?.type === "complete";

                      return (
                        <div className="max-w-[85%]">
                          <div className="p-4 text-slate-100 rounded-xl rounded-bl-sm leading-relaxed wrap-break-word">
                            <div className="">
                              {[...message.content]
                                .reverse()
                                .map((part, index) => {
                                if (part.type === "text") {
                                  return (
                                    <div
                                      key={index}
                                      className="leading-relaxed prose prose-invert prose-p:my-2 prose-headings:mt-4 prose-headings:mb-2 prose-headings:font-semibold prose-headings:leading-tight prose-h1:text-[1.75rem] prose-h2:text-2xl prose-h3:text-xl prose-h4:text-lg prose-ul:my-2 prose-ul:pl-6 prose-ol:my-2 prose-ol:pl-6 prose-li:my-1 prose-code:bg-black/30 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:font-mono prose-code:text-[0.9em] prose-pre:bg-black/40 prose-pre:p-3 prose-pre:rounded-md prose-pre:overflow-x-auto prose-pre:my-3 prose-pre:code:bg-transparent prose-pre:code:p-0 prose-pre:code:text-[0.85rem] prose-blockquote:border-l-4 prose-blockquote:border-blue-400 prose-blockquote:pl-4 prose-blockquote:my-3 prose-blockquote:text-slate-300 prose-blockquote:italic prose-a:text-blue-400 prose-a:no-underline prose-a:border-b prose-a:border-transparent hover:prose-a:border-blue-400 prose-a:transition-colors prose-table:border-collapse prose-table:w-full prose-table:my-3 prose-th:border prose-th:border-slate-700 prose-th:p-2 prose-th:text-left prose-th:bg-blue-500/20 prose-th:font-semibold prose-td:border prose-td:border-slate-700 prose-td:p-2 prose-tr:even:bg-black/10 prose-hr:border-0 prose-hr:border-t prose-hr:border-slate-700 prose-hr:my-4 prose-img:max-w-full prose-img:rounded-md prose-img:my-2 max-w-none"
                                    >
                                      <ReactMarkdown
                                        remarkPlugins={[remarkGfm]}
                                      >
                                        {part.text}
                                      </ReactMarkdown>
                                    </div>
                                  );
                                }

                                if (part.type === "tool-call") {
                                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                                  const toolCall = part as any;
                                  const toolName =
                                    toolCall.toolName || "Unknown Tool";
                                  const result = toolCall.result;

                                  return (
                                    <Accordion variant="filled" className="w-fit">
                                      <Accordion.Item
                                        key={toolCall.result}
                                        value={index.toString()}
                                        className="w-fit"
                                      >
                                        <Accordion.Control className="w-fit">
                                          {toolName}
                                        </Accordion.Control>
                                        <Accordion.Panel className="w-fit">
                                          <div
                                            key={index}
                                            className="mt-3 p-3 bg-black/20 rounded-md border-l-4 border-blue-400 w-fit"
                                          >
                                            <div className="text-[0.85rem] font-semibold mb-2 text-blue-400">
                                              🔧{" "}
                                              {toolName ===
                                              "execute_dynamic_query"
                                                ? "Executing SQL Query"
                                                : toolName}
                                            </div>
                                            {result && (
                                              <div className="text-xs max-h-96 overflow-y-auto w-fit">
                                                {result.success === false ? (
                                                  <div className="text-red-300 p-2 bg-red-900/20 rounded border-l-4 border-red-600 w-fit">
                                                    ❌ Error: {result.error}
                                                  </div>
                                                ) : result.data &&
                                                  Array.isArray(result.data) ? (
                                                  <div className="text-green-300 p-2 bg-green-900/10 rounded border-l-4 border-green-600 w-fit">
                                                    ✅ Query returned{" "}
                                                    {result.rowCount ||
                                                      result.data.length}{" "}
                                                    row(s)
                                                    {result.data.length > 0 && (
                                                      <details className="mt-2 cursor-pointer w-fit">
                                                        <summary className="text-[0.85rem] text-blue-400 py-1 select-none cursor-pointer hover:text-blue-300">
                                                          View results
                                                        </summary>
                                                        <pre className="mt-2 p-3 bg-black/40 rounded font-mono text-[0.7rem] overflow-x-auto max-h-96 overflow-y-auto w-fit">
                                                          {JSON.stringify(
                                                            result.data,
                                                            null,
                                                            2
                                                          )}
                                                        </pre>
                                                      </details>
                                                    )}
                                                  </div>
                                                ) : (
                                                  <pre className="my-2 p-3 bg-black/30 rounded font-mono text-xs overflow-x-auto max-h-72 overflow-y-auto w-fit">
                                                    {JSON.stringify(
                                                      result,
                                                      null,
                                                      2
                                                    )}
                                                  </pre>
                                                )}
                                              </div>
                                            )}
                                          </div>
                                        </Accordion.Panel>
                                      </Accordion.Item>
                                    </Accordion>
                                  );
                                }

                                return null;
                              })}
                            </div>
                          </div>
                          {isComplete && (
                            <div className="flex gap-2 mt-2 ml-1">
                              <button
                                onClick={handleCopy}
                                className="p-2 bg-slate-700/50 hover:bg-slate-600 text-slate-300 rounded-md transition-all duration-200"
                                title={copied ? "Copied!" : "Copy response"}
                              >
                                {copied ? <IconCheck size={16} /> : <IconCopy size={16} />}
                              </button>
                              <button
                                onClick={handleRegenerate}
                                className="p-2 bg-slate-700/50 hover:bg-slate-600 text-slate-300 rounded-md transition-all duration-200"
                                title="Regenerate response"
                              >
                                <IconRefresh size={16} />
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    };

                    return (
                      <MessagePrimitive.Root className="mb-4 animate-[fadeIn_0.3s_ease-in] flex justify-start">
                        <AssistantMessageContent />
                      </MessagePrimitive.Root>
                    );
                  },
                }}
              />
            </ThreadPrimitive.Viewport>

            <ThreadPrimitive.If running>
              <div className="flex justify-center my-4">
                <ComposerPrimitive.Cancel className="py-2 px-6 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold cursor-pointer transition-all duration-200 shadow-md flex items-center gap-2">
                  <IconPlayerStop size={18} />
                  Stop Generating
                </ComposerPrimitive.Cancel>
              </div>
            </ThreadPrimitive.If>

            <ComposerPrimitive.Root className="flex gap-3 p-6 bg-transparent rounded-3xl border border-slate-700 my-6 mx-auto max-w-[800px] w-full shadow-[0_2px_8px_rgba(0,0,0,0.2)]">
              <ComposerPrimitive.Input
                className="flex-1 py-2 border-0 bg-transparent text-slate-100 text-base font-inherit transition-all duration-200 resize-none min-h-6 max-h-48 focus:outline-none placeholder:text-slate-600"
                placeholder="Ask anything"
              />
              <ComposerPrimitive.Send className="py-2 px-4 rounded-lg border-0 bg-transparent text-slate-600 text-sm font-semibold cursor-pointer transition-all duration-200 h-fit self-end hover:enabled:text-slate-100 disabled:opacity-30 disabled:cursor-not-allowed">
                Send
              </ComposerPrimitive.Send>
            </ComposerPrimitive.Root>
          </ThreadPrimitive.Root>
        </div>
      </div>
    </AssistantRuntimeProvider>
  );
}
