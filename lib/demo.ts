// Sample class content and quizzes, loaded only in demo mode.
// The check reads the environment variable directly (not through another module), so a production build with
// NEXT_PUBLIC_DEMO_MODE=false drops these imports and the paid notes and quiz answers are never sent to visitors.
export async function loadDemo() {
  if (process.env.NEXT_PUBLIC_DEMO_MODE === 'false') {
    return null;
  } else {
    const [content, quizzes] = await Promise.all([import('./demo-content.json'), import('./demo-quizzes.json')]);
    return { content: content.default, quizzes: quizzes.default };
  }
}
