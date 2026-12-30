import { useEffect } from 'react';
import { BOOSTER_PACK_BY_ID } from '@/data/packs';
import { JOKER_BY_ID } from '@/data/jokers';
import { PLANET_BY_RANK } from '@/data/planets';
import { CONSUMABLE_BY_ID } from '@/data/consumables';
import { SPECTRAL_BY_ID, spectralDesc, spectralName, spectralRisk } from '@/data/spectrals';
import { getHandSize, getMaxJokers, useGameStore } from '@/engine/runStore';
import { tr } from '@/i18n/strings';
import { emitFx } from '@/motion/fxBus';
import { WordCard } from './WordCard';

export function BoosterPackModal() {
  const openPack = useGameStore((s) => s.openPack);
  const packSelectedUids = useGameStore((s) => s.packSelectedUids);
  const handLevels = useGameStore((s) => s.handLevels);
  const jokers = useGameStore((s) => s.jokers);
  const jokersCount = jokers.length;
  const negativeJokers = useGameStore((s) => s.negativeJokers);
  const handSizeDeltaFromSpectrals = useGameStore((s) => s.handSizeDeltaFromSpectrals);
  const deckId = useGameStore((s) => s.deckId);
  const vouchers = useGameStore((s) => s.vouchers);
  const challengeId = useGameStore((s) => s.challengeId);
  const maxJokers = getMaxJokers(deckId, vouchers, challengeId, negativeJokers.length);
  const currentHandSize = getHandSize(deckId, vouchers, challengeId, handSizeDeltaFromSpectrals);
  const lowPower = useGameStore((s) => s.save.settings.lowPower);
  const lang = useGameStore((s) => s.save.settings.lang);
  const pickPackWord = useGameStore((s) => s.pickPackWord);
  const pickPackJoker = useGameStore((s) => s.pickPackJoker);
  const pickPackPlanet = useGameStore((s) => s.pickPackPlanet);
  const togglePackPreviewCard = useGameStore((s) => s.togglePackPreviewCard);
  const usePackConsumable = useGameStore((s) => s.usePackConsumable);
  const usePackSpectral = useGameStore((s) => s.usePackSpectral);
  const skipOpenPack = useGameStore((s) => s.skipOpenPack);

  const openPackId = openPack?.packId;
  useEffect(() => {
    if (!openPackId || lowPower) return;
    const packMeta = BOOSTER_PACK_BY_ID[openPackId];
    emitFx({ type: 'packRip', accent: packMeta.accent });
  }, [openPackId, openPack, lowPower]);

  if (!openPack) return null;
  const meta = BOOSTER_PACK_BY_ID[openPack.packId];

  return (
    <div className="modal-backdrop modal-backdrop-enter">
      <div className="px-panel modal-box modal-box-enter pack-modal-box" style={{ borderColor: meta.accent }}>
        <div className="pack-rip-header" style={{ position: 'relative', overflow: 'hidden' }}>
          <div className="pack-rip-flash" aria-hidden="true" />
          <div className="pack-rip-glyph" style={{ color: meta.accent }}>
            {meta.glyph}
          </div>
          <div>
            <div style={{ fontSize: 22, fontWeight: 800, color: meta.accent }}>
              {meta.zh} · {meta.eo}
            </div>
            <div style={{ fontSize: 12, color: '#cbd5df', marginTop: 2 }}>
              {openPack.packId === 'vortpako' && '撕开卡袋！点击下方任意 1 张词卡收入本局牌库'}
              {openPack.packId === 'jokerpako' &&
                `撕开盲盒！挑 1 张词缀小丑立刻装备（当前小丑槽 ${jokersCount}/${maxJokers}）`}
              {openPack.packId === 'planedpako' && '星图展开！挑 1 张星球卷轴立刻永久提升牌型等级'}
              {openPack.packId === 'rulajpako' &&
                '先点选下方 1 张（瘦身剪刀可选 1~2 张）牌库词卡，再点上方卷轴当场生效！'}
              {openPack.packId === 'spektrapako' && tr(lang, 'spectralPackHint')}
            </div>
          </div>
        </div>

        {openPack.packId === 'vortpako' && (
          <div className="pack-card-stage">
            {openPack.cards.map((card, i) => (
              <WordCard
                key={card.uid}
                card={card}
                revealZh
                flipOnMount
                dealDelayMs={i * 95}
                lowPower={lowPower}
                fxId={`pack-card-${card.uid}`}
                onClick={() => {
                  emitFx({
                    type: 'burst',
                    tone: 'chips',
                    selector: `[data-fx-id="pack-card-${card.uid}"]`,
                    count: 12,
                  });
                  pickPackWord(card.uid);
                }}
              />
            ))}
          </div>
        )}

        {openPack.packId === 'jokerpako' && (
          <div className="pack-card-stage">
            {openPack.jokers.length === 0 ? (
              <div style={{ color: '#9eb0c0', padding: 20 }}>已拥有全部词缀小丑！可直接跳过。</div>
            ) : (
              openPack.jokers.map((id, i) => {
                const def = JOKER_BY_ID[id];
                return (
                  <div
                    key={id}
                    data-fx-id={`pack-joker-${id}`}
                    className={`shop-joker-item shop-offer-card pack-joker-pick ${def.rarity} pack-stagger-item`}
                    style={{ animationDelay: `${i * 80}ms` }}
                  >
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: 24, fontWeight: 800, color: '#f5b935' }}>{def.glyph}</span>
                        <span style={{ fontSize: 10, color: '#9eb0c0', textTransform: 'uppercase' }}>{def.rarity}</span>
                      </div>
                      <div style={{ fontWeight: 700, fontSize: 15, marginTop: 4 }}>{def.zh}</div>
                      <div style={{ fontSize: 11, color: '#9eb0c0' }}>{def.name}</div>
                      <div style={{ fontSize: 12, color: '#dbe4ec', marginTop: 6, lineHeight: 1.4 }}>{def.desc}</div>
                    </div>
                    <button
                      className="px-btn sm gold"
                      disabled={jokersCount >= maxJokers}
                      onClick={() => {
                        emitFx({
                          type: 'burst',
                          tone: 'money',
                          selector: `[data-fx-id="pack-joker-${id}"]`,
                          count: 14,
                        });
                        pickPackJoker(id);
                      }}
                    >
                      {jokersCount >= maxJokers ? '小丑槽已满' : '收入槽位'}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        )}

        {openPack.packId === 'planedpako' && (
          <div className="pack-card-stage">
            {openPack.planets.map((rankId, i) => {
              const p = PLANET_BY_RANK[rankId];
              const curLv = handLevels[rankId] ?? 1;
              return (
                <div
                  key={rankId}
                  data-fx-id={`pack-planet-${rankId}`}
                  className="shop-joker-item shop-offer-card pack-joker-pick pack-stagger-item"
                  style={{ borderColor: '#3687c7', background: '#132436', animationDelay: `${i * 80}ms` }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 24, fontWeight: 800, color: '#67c8ff' }}>{p.glyph}</span>
                      <span className="num" style={{ fontSize: 12, color: '#f5b935' }}>
                        Lv.{curLv} → Lv.{curLv + 1}
                      </span>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 15, marginTop: 6 }}>{p.zhName}</div>
                    <div className="num" style={{ fontSize: 12, color: '#b5e3ff', marginTop: 6 }}>
                      +{p.addChips} 筹码 / +{p.addMult} 倍率
                    </div>
                  </div>
                  <button
                    className="px-btn sm blue"
                    onClick={() => {
                      emitFx({
                        type: 'burst',
                        tone: 'chips',
                        selector: `[data-fx-id="pack-planet-${rankId}"]`,
                        count: 16,
                      });
                      pickPackPlanet(rankId);
                    }}
                  >
                    立刻升级
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {openPack.packId === 'rulajpako' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="pack-card-stage">
              {openPack.consumables.map((id, i) => {
                const def = CONSUMABLE_BY_ID[id];
                const maxSel = def.maxSelect ?? 1;
                const ready =
                  !def.needsSelection || (packSelectedUids.length >= 1 && packSelectedUids.length <= maxSel);
                return (
                  <div
                    key={id}
                    data-fx-id={`pack-cons-${id}`}
                    className="shop-joker-item shop-offer-card pack-joker-pick pack-stagger-item"
                    style={{
                      borderColor: ready ? '#c482ff' : '#5b3c85',
                      background: '#221633',
                      animationDelay: `${i * 75}ms`,
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 22, fontWeight: 800, color: '#dfbeff' }}>{def.glyph}</div>
                      <div style={{ fontWeight: 700, fontSize: 14, marginTop: 2 }}>{def.zh}</div>
                      <div style={{ fontSize: 11, color: '#d7cde6', marginTop: 4, lineHeight: 1.35 }}>{def.desc}</div>
                    </div>
                    <button
                      className={`px-btn sm ${ready ? 'green' : ''}`}
                      onClick={() => {
                        if (ready) {
                          if (def.needsSelection && packSelectedUids.length > 0) {
                            packSelectedUids.forEach((uid) => {
                              emitFx({
                                type: 'burst',
                                tone: 'xmult',
                                selector: `[data-fx-id="pack-prev-${uid}"]`,
                                count: 14,
                              });
                            });
                          } else {
                            emitFx({
                              type: 'burst',
                              tone: 'xmult',
                              selector: `[data-fx-id="pack-cons-${id}"]`,
                              count: 14,
                            });
                          }
                        }
                        usePackConsumable(id);
                      }}
                    >
                      {!def.needsSelection
                        ? '立即发动'
                        : ready
                          ? `对已选 ${packSelectedUids.length} 张使用`
                          : maxSel > 1
                            ? '先在下方选 1~2 张'
                            : '先在下方选 1 张'}
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="pack-preview-tray">
              <div style={{ fontSize: 12, color: '#cbd5df', marginBottom: 8, textAlign: 'center' }}>
                从当前牌库现场抽出的 5 张预览词卡（已选 <span className="num">{packSelectedUids.length}</span> 张）：
              </div>
              <div className="pack-card-stage">
                {openPack.previewHand.map((card, i) => (
                  <WordCard
                    key={card.uid}
                    card={card}
                    revealZh
                    dealDelayMs={i * 65}
                    lowPower={lowPower}
                    fxId={`pack-prev-${card.uid}`}
                    selected={packSelectedUids.includes(card.uid)}
                    onClick={() => togglePackPreviewCard(card.uid)}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {openPack.packId === 'spektrapako' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="pack-card-stage">
              {openPack.spectrals.map((id, i) => {
                const def = SPECTRAL_BY_ID[id];
                const hasNonNegJoker = jokers.some((jid) => !negativeJokers.includes(jid));
                let ready = true;
                let btnLabel =
                  lang === 'en' ? 'Cast Spectral' : lang === 'eo' ? 'Uzi Spektron' : '发动幽灵秘典';

                if (def.needsSelection) {
                  ready = packSelectedUids.length === 1;
                  btnLabel = ready
                    ? lang === 'en'
                      ? 'Stamp Selected Card'
                      : lang === 'eo'
                        ? 'Stampi Elektitan'
                        : '为已选 1 张盖封'
                    : lang === 'en'
                      ? 'Pick 1 card below'
                      : lang === 'eo'
                        ? 'Elektu 1 karton sube'
                        : '先在下方选 1 张词卡';
                } else if (id === 'ektoplasmo') {
                  if (maxJokers === 0) {
                    ready = false;
                    btnLabel = lang === 'en' ? 'Joker slots locked' : lang === 'eo' ? 'Ĵokeroj ŝlositaj' : '挑战禁小丑槽';
                  } else if (!hasNonNegJoker) {
                    ready = false;
                    btnLabel =
                      lang === 'en'
                        ? 'Need non-Negative Joker'
                        : lang === 'eo'
                          ? 'Bezonas ne-negativan ĵokeron'
                          : '需先拥有非负片小丑';
                  } else if (currentHandSize <= 4) {
                    ready = false;
                    btnLabel =
                      lang === 'en'
                        ? 'Hand size at min (4)'
                        : lang === 'eo'
                          ? 'Man-grandeco je min (4)'
                          : '手牌上限已达下限 4';
                  }
                } else if (id === 'hekso') {
                  if (jokersCount === 0) {
                    ready = false;
                    btnLabel = lang === 'en' ? 'Need at least 1 Joker' : lang === 'eo' ? 'Bezonas 1 ĵokeron' : '需至少 1 张小丑';
                  }
                }

                return (
                  <div
                    key={id}
                    data-fx-id={`pack-spectral-${id}`}
                    className={`shop-joker-item shop-offer-card pack-joker-pick pack-spectral-card pack-stagger-item ${
                      def.rare ? 'is-rare' : ''
                    }`}
                    style={{
                      borderColor: ready ? def.accent : '#3e4c5e',
                      animationDelay: `${i * 80}ms`,
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 4 }}>
                        <span style={{ fontSize: 24, fontWeight: 800, color: def.accent }}>{def.glyph}</span>
                        {def.rare ? (
                          <span className="spectral-rare-pill">
                            ★ {lang === 'en' ? 'RARE' : lang === 'eo' ? 'RARA' : '传说'}
                          </span>
                        ) : (
                          <span style={{ fontSize: 10, color: '#8ab7cc', letterSpacing: 0.5 }}>{def.eo}</span>
                        )}
                      </div>
                      <div style={{ fontWeight: 800, fontSize: 14, marginTop: 4, color: '#f2f8ff' }}>
                        {spectralName(id, lang)}
                      </div>
                      <div style={{ fontSize: 11, color: '#d7e6f4', marginTop: 4, lineHeight: 1.35 }}>
                        {spectralDesc(id, lang)}
                      </div>
                      <div className="spectral-risk-pill">{spectralRisk(id, lang)}</div>
                    </div>
                    <button
                      className={`px-btn sm ${ready ? (def.rare ? 'gold' : 'green') : ''}`}
                      disabled={!ready && !def.needsSelection}
                      onClick={() => {
                        if (ready) {
                          if (def.needsSelection && packSelectedUids.length > 0) {
                            packSelectedUids.forEach((uid) => {
                              emitFx({
                                type: 'burst',
                                tone: 'xmult',
                                selector: `[data-fx-id="pack-prev-${uid}"]`,
                                count: 16,
                              });
                            });
                          } else {
                            emitFx({
                              type: 'burst',
                              tone: 'xmult',
                              selector: `[data-fx-id="pack-spectral-${id}"]`,
                              count: def.rare ? 24 : 16,
                            });
                          }
                        }
                        usePackSpectral(id);
                      }}
                    >
                      {btnLabel}
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="pack-preview-tray spectral-preview-tray">
              <div style={{ fontSize: 12, color: '#bfe9ff', marginBottom: 8, textAlign: 'center' }}>
                {lang === 'en' ? (
                  <>
                    Preview hand from your deck (selected <span className="num">{packSelectedUids.length}</span>/1):
                  </>
                ) : lang === 'eo' ? (
                  <>
                    Antaŭrigardaj kartoj el via kartaro (elektitaj <span className="num">{packSelectedUids.length}</span>/1):
                  </>
                ) : (
                  <>
                    从当前牌库现场抽出的 5 张预览词卡（已选 <span className="num">{packSelectedUids.length}</span>/1 张）：
                  </>
                )}
              </div>
              <div className="pack-card-stage">
                {openPack.previewHand.map((card, i) => (
                  <WordCard
                    key={card.uid}
                    card={card}
                    revealZh
                    dealDelayMs={i * 65}
                    lowPower={lowPower}
                    fxId={`pack-prev-${card.uid}`}
                    selected={packSelectedUids.includes(card.uid)}
                    onClick={() => togglePackPreviewCard(card.uid)}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 14 }}>
          <button className="px-btn sm" onClick={skipOpenPack}>
            跳过此卡包
          </button>
        </div>
      </div>
    </div>
  );
}
