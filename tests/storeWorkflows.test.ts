import { useTeetarStore } from '@/stores/useTeetarStore';

describe('Teetar Store Core, Safety & Moderation Workflows', () => {
  beforeEach(() => {
    useTeetarStore.getState().resetDemoData();
    useTeetarStore.getState().signInDemo(false);
  });

  test('Creates post, enforces reply cooldown, and toggles like/bookmark', () => {
    const store = useTeetarStore.getState();
    const res1 = store.createPost({ text: 'Testing Teetar native post creation' });
    expect(res1.ok).toBe(true);
    expect(res1.post).toBeDefined();

    const postId = res1.post!.id;
    store.toggleLike(postId);
    expect(useTeetarStore.getState().likedPostIds).toContain(postId);

    store.toggleBookmark(postId, 'folder_design');
    expect(useTeetarStore.getState().bookmarkedPostIds).toContain(postId);

    // Reply cooldown enforcement
    const reply1 = useTeetarStore.getState().createPost({
      text: 'First thoughtful reply',
      replyToPostId: 'post_1',
    });
    expect(reply1.ok).toBe(true);

    const reply2 = useTeetarStore.getState().createPost({
      text: 'Immediate second reply should hit cooldown',
      replyToPostId: 'post_1',
    });
    expect(reply2.ok).toBe(false);
    expect(reply2.error).toContain('Slow Mode');
  });

  test('Safety Mode tightens permissions and reverses cleanly to prior state', () => {
    const store = useTeetarStore.getState();
    expect(store.safetySettings.replyPermission).toBe('everyone');

    store.enableSafetyMode();
    expect(useTeetarStore.getState().safetySettings.safetyModeEnabled).toBe(true);
    expect(useTeetarStore.getState().safetySettings.replyPermission).toBe('following');

    useTeetarStore.getState().disableSafetyMode();
    expect(useTeetarStore.getState().safetySettings.safetyModeEnabled).toBe(false);
    expect(useTeetarStore.getState().safetySettings.replyPermission).toBe('everyone');
  });

  test('Ordinary user cannot execute admin moderation actions; admin account can', () => {
    const store = useTeetarStore.getState();
    const report = store.submitReport({
      targetType: 'post',
      targetId: 'post_18',
      targetSummary: 'Demo spam post',
      reason: 'spam',
      details: 'Repetitive engagement bait in timeline.',
    });
    expect(report.referenceNumber).toMatch(/^TTR-\d{4}-\d{4}$/);

    // Non-admin blocked
    const denied = useTeetarStore
      .getState()
      .adminReviewReport(report.id, 'action_taken', 'Should fail');
    expect(denied.ok).toBe(false);

    // Switch to demo admin
    useTeetarStore.getState().signInDemo(true);
    const allowed = useTeetarStore
      .getState()
      .adminReviewReport(report.id, 'action_taken', 'Suppressed in demo review');
    expect(allowed.ok).toBe(true);
  });

  test('Reset Demo Data preserves live_x posts while restoring demo content', () => {
    useTeetarStore.setState((s) => ({
      posts: [
        {
          id: 'x_post_999',
          authorId: 'x_user_1',
          text: 'Preserved X post',
          media: [],
          categoryTags: [],
          classificationConfidence: 'unclassified',
          language: 'en',
          hashtags: [],
          mentions: [],
          createdAt: new Date().toISOString(),
          likeCount: 0,
          replyCount: 0,
          repostCount: 0,
          bookmarkCount: 0,
          viewCount: 0,
          source: 'live_x',
        },
        ...s.posts,
      ],
    }));

    useTeetarStore.getState().resetDemoData();
    const after = useTeetarStore.getState().posts;
    expect(after.some((p) => p.id === 'x_post_999')).toBe(true);
  });
});
