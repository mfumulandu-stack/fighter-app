import { replySnippet, isReplySwipe } from './chatReply';

test('Text wird gekuerzt', () => {
  const long = 'a'.repeat(100);
  expect(replySnippet({ content: long }).length).toBe(80);
  expect(replySnippet({ content: 'Hallo\nwie gehts' })).toBe('Hallo wie gehts');
});
test('Foto und Protokoll', () => {
  expect(replySnippet({ content: '', image_url: 'x' })).toBe('📷 Foto');
  expect(replySnippet({ content: '⚔️ FIGHT REQUEST\nTyp: Sparring' })).toBe('⚔️ FIGHT REQUEST');
  expect(replySnippet(null)).toBe('');
});
test('Swipe', () => {
  expect(isReplySwipe(70, 5)).toBe(true);
  expect(isReplySwipe(40, 5)).toBe(false);
  expect(isReplySwipe(80, 60)).toBe(false);
});
