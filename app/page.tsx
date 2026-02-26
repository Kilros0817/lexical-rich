import RichTextEditor from "./components/RichTextEditor";

export default function Home() {
  return (
    <div className="min-h-screen p-8 font-[family-name:var(--font-geist-sans)]">
      <main className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-6">
          Lexical Rich Text Editor
        </h1>
        <RichTextEditor />
      </main>
    </div>
  );
}
