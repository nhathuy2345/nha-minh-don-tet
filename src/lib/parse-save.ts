import type { GameSave } from '@/types/save';

function natural(value: unknown) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function isText(value: unknown) {
  return typeof value === 'string';
}

function position(value: { posX: unknown; posY: unknown }) {
  return Number.isFinite(value.posX) && Number.isFinite(value.posY);
}

function optionalMap(input: unknown, validate: (entry: unknown) => boolean) {
  return input === undefined || (input !== null && typeof input === 'object' &&
    !Array.isArray(input) && Object.values(input).every(validate));
}

function validDecorations(input: unknown) {
  return optionalMap(input, entries => Array.isArray(entries) && entries.every(o =>
    o && position(o) && [o.id, o.label, o.emoji].every(isText)));
}

// Absent legacy fields are initialized by the corresponding hooks. Reject malformed
// nested data before mounting the session, so autosave never replaces a broken save.
export function parseSave(input: unknown): GameSave {
  const saved = input as GameSave;
  const stats = saved?.stats;
  const journey = saved?.journey;
  if (!stats || ![stats.coins, stats.goldBars, stats.level, stats.xp, stats.energy, stats.maxEnergy]
    .every(n => Number.isSafeInteger(n) && n >= 0) || stats.level < 1 || stats.xp >= 100 ||
    stats.energy > stats.maxEnergy || stats.maxEnergy <= 0 ||
    (saved.energyUpdatedAt !== undefined && !natural(saved.energyUpdatedAt)) ||
    (saved.selectedHouseId !== undefined && !['nha-que','nha-pho','nha-go'].includes(saved.selectedHouseId)) ||
    [saved.tutorialDone, saved.starterHintsDismissed, saved.soundOn, saved.passportRewardClaimed, journey?.cleaned]
      .some(flag => flag !== undefined && typeof flag !== 'boolean') ||
    (saved.lixiClaimedDate != null && typeof saved.lixiClaimedDate !== 'string') ||
    (saved.attendance !== undefined && (!natural(saved.attendance?.streak) ||
      (saved.attendance.lastClaimDate !== null && !isText(saved.attendance.lastClaimDate)))) ||
    (saved.dailyMissions !== undefined && (!isText(saved.dailyMissions?.date) ||
      !Array.isArray(saved.dailyMissions.claimed) || !saved.dailyMissions.claimed.every(isText) ||
      !saved.dailyMissions.progress || !optionalMap(saved.dailyMissions.progress, natural))) ||
    !validDecorations(saved.treeOrnaments) ||
    !optionalMap(saved.familyLevels, natural) ||
    !optionalMap(saved.styleChoices, value => value === 'traditional' || value === 'modern') ||
    !optionalMap(saved.accessibility, value => typeof value === 'boolean') ||
    !Array.isArray(saved.items) ||
    new Set(saved.items.map(i => i?.id)).size !== saved.items.length ||
    saved.items.some(i => !i || typeof i.name !== 'string' ||
      (i.stored !== undefined && typeof i.stored !== 'boolean') || typeof i.id !== 'string' || typeof i.imageUrl !== 'string' ||
      (i.readyAt !== undefined && !natural(i.readyAt)) ||
      (i.isReady !== undefined && typeof i.isReady !== 'boolean') ||
      !position(i)) ||
    !Array.isArray(saved.quests) || saved.quests.some(q => !q || typeof q.id !== 'string' ||
      (q.progress !== undefined && !natural(q.progress)) ||
      (q.completed !== undefined && typeof q.completed !== 'boolean')) ||
    !['empty','ready','cooking'].includes(saved.pot?.status) ||
    (saved.pot.endsAt != null && !natural(saved.pot.endsAt)) ||
    (saved.pot.status === 'cooking' && saved.pot.endsAt === undefined) ||
    (saved.version !== undefined && saved.version !== 2) ||
    (saved.journey !== undefined && (!Number.isInteger(saved.journey?.carpReleased) ||
      saved.journey.carpReleased < 0 || saved.journey.carpReleased > 3 ||
      typeof saved.journey.wishSent !== 'boolean' || typeof saved.journey.countdownDone !== 'boolean')) ||
    (saved.fireworkCount !== undefined && (!Number.isSafeInteger(saved.fireworkCount) || saved.fireworkCount < 0)) ||
    (saved.warmth !== undefined && !Number.isSafeInteger(saved.warmth)) ||
    (saved.potPos !== undefined && (!Number.isFinite(saved.potPos?.posX) || !Number.isFinite(saved.potPos?.posY))) ||
    [saved.completedStages, saved.exploredLocations, saved.unlockedCollections, saved.collectiveWishes,
      saved.bonusClaims, saved.friendClaims].some(a => a !== undefined &&
        (!Array.isArray(a) || a.some(item => typeof item !== 'string'))) ||
    (saved.journal !== undefined && (!Array.isArray(saved.journal) ||
      saved.journal.some(entry => !entry || ![entry.id, entry.title, entry.detail, entry.timestamp].every(isText)))) ||
    (saved.coopMembers !== undefined && (!Array.isArray(saved.coopMembers) ||
      saved.coopMembers.some(m => !m || ![m.id, m.name, m.avatar, m.role].every(isText) || !natural(m.progress))))) {
    throw new Error('Bản lưu không hợp lệ hoặc khác phiên bản. Đã dừng ghi để bảo vệ dữ liệu.');
  }
  return saved;
}

