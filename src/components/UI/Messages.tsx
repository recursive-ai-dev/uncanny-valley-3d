interface MessagesProps {
  messages: string[];
}

export function Messages({ messages }: MessagesProps) {
  return (
    <section className="pointer-events-none absolute bottom-5 left-5 right-5 space-y-2 sm:bottom-8 sm:left-8 sm:right-auto sm:w-[34rem]">
      {messages.map((message, index) => (
        <p
          key={`${message}-${index}`}
          className="bg-black/35 px-4 py-3 text-sm leading-6 text-stone-100/90 shadow-xl shadow-black/20 backdrop-blur-md"
          style={{ opacity: 1 - index * 0.18 }}
        >
          {message}
        </p>
      ))}
    </section>
  );
}
