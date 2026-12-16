import { canSpendXBudget, normaliseMockOrLiveXPayload } from '@/services/xFeedService';
import { ApiBudgetStatus } from '@/types';

const baseBudget: ApiBudgetStatus = {
  integrationEnabled: false,
  demoModeEnabled: true,
  maxPostsPerRequest: 10,
  dailyRequestLimit: 10,
  requestsUsedToday: 0,
  dailyBudgetUsd: 0,
  estimatedSpendTodayUsd: 0,
  logs: [],
};

describe('X API Cost Protection & Normalisation', () => {
  test('Blocks request when Live X integration is disabled', () => {
    const check = canSpendXBudget(baseBudget, 10);
    expect(check.allowed).toBe(false);
    expect(check.reason).toContain('disabled');
  });

  test('Zero daily budget prevents paid X API requests even when integration flag is true', () => {
    const check = canSpendXBudget({ ...baseBudget, integrationEnabled: true, dailyBudgetUsd: 0 }, 10);
    expect(check.allowed).toBe(false);
    expect(check.reason).toContain('$0.00');
  });

  test('Daily request quota limit blocks concurrent/excess requests', () => {
    const check = canSpendXBudget(
      { ...baseBudget, integrationEnabled: true, dailyBudgetUsd: 5, requestsUsedToday: 10 },
      10
    );
    expect(check.allowed).toBe(false);
    expect(check.reason).toContain('limit');
  });

  test('Normalises mock X payload while preserving attribution and never granting Teetar verification', () => {
    const normalised = normaliseMockOrLiveXPayload({
      source: 'live_x',
      posts: [
        {
          externalPostId: '188888888',
          text: 'Hello from X v2 mock',
          createdAt: '2026-12-16T09:00:00.000Z',
          externalUrl: 'https://x.com/example/status/188888888',
          author: {
            externalUserId: '42',
            username: 'example_user',
            displayName: 'Example Author',
          },
          metrics: { likeCount: 5, replyCount: 1, repostCount: 2 },
        },
      ],
      nextToken: 'tok_2',
      usage: {
        estimatedCostUsd: 0.07,
        requestsUsedToday: 1,
        dailyRequestLimit: 10,
        remainingBudgetUsd: 4.93,
      },
    });

    expect(normalised.posts).toHaveLength(1);
    expect(normalised.posts[0].source).toBe('live_x');
    expect(normalised.posts[0].externalUrl).toBe('https://x.com/example/status/188888888');
    expect(normalised.profiles[0].verificationType).toBe('none');
    expect(normalised.nextToken).toBe('tok_2');
  });
});
