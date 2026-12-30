import { useState, type MouseEvent } from 'react';
import { JOKER_BY_ID } from '@/data/jokers';
import { VOUCHER_BY_ID } from '@/data/vouchers';
import { CONSUMABLE_BY_ID, MAX_CONSUMABLES } from '@/data/consumables';
import { PLANET_BY_RANK } from '@/data/planets';
import { BOOSTER_PACK_BY_ID } from '@/data/packs';
import { CHALLENGE_BY_ID } from '@/data/challenges';
import { getEffectiveShopPrice, getMaxJokers, useGameStore } from '@/engine/runStore';
import { tr } from '@/i18n/strings';
import { emitFx } from '@/motion/fxBus';

export function ShopView() {
  const shop = useGameStore((s) => s.shop);
  const money = useGameStore((s) => s.money);
  const jokersCount = useGameStore((s) => s.jokers.length);
  const negativeJokers = useGameStore((s) => s.negativeJokers);
  const consumablesCount = useGameStore((s) => s.consumables.length);
  const handLevels = useGameStore((s) => s.handLevels);
  const tutorialStep = useGameStore((s) => s.tutorialStep);
  const lang = useGameStore((s) => s.save.settings.lang);
  const lowPower = useGameStore((s) => s.save.settings.lowPower);
  const buyJoker = useGameStore((s) => s.buyJoker);
  const buyConsumable = useGameStore((s) => s.buyConsumable);
  const buyPlanet = useGameStore((s) => s.buyPlanet);
  const buyPack = useGameStore((s) => s.buyPack);
  const buyVoucher = useGameStore((s) => s.buyVoucher);
  const deckId = useGameStore((s) => s.deckId);
  const stakeId = useGameStore((s) => s.stakeId);
  const challengeId = useGameStore((s) => s.challengeId);
  const vouchers = useGameStore((s) => s.vouchers);
  const challengeDef = challengeId ? CHALLENGE_BY_ID[challengeId] : null;
  const noShopJokers = Boolean(challengeDef?.rules.noShopJokers || challengeDef?.rules.maxJokers === 0);
  const maxJokers = getMaxJokers(deckId, vouchers, challengeId, negativeJokers.length);
  const priceOf = (base: number, kind: 'joker' | 'planet' | 'pack' | 'consumable' | 'voucher') =>
    getEffectiveShopPrice(base, shop?.halfPrice ?? false, vouchers, stakeId, kind, deckId);
  const rerollShop = useGameStore((s) => s.rerollShop);
  const nextBlind = useGameStore((s) => s.nextBlind);
  const [rerollSeq, setRerollSeq] = useState(0);

  if (!shop) return null;

  const handleReroll = () => {
    if (money < shop.rerollCost) return;
    rerollShop();
    setRerollSeq((n) => n + 1);
  };

  const handlePackMove = (e: MouseEvent<HTMLDivElement>, sold: boolean) => {
    if (lowPower || sold) return;
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    const rx = (-ny * 12).toFixed(2);
    const ry = (nx * 14).toFixed(2);
    el.style.transform = `perspective(560px) translateY(-4px) rotateX(${rx}deg) rotateY(${ry}deg) scale(1.02)`;
  };

  const handlePackLeave = (e: MouseEvent<HTMLDivElement>) => {
    e.currentTarget.style.transform = '';
  };

  return (
    <div
      className="px-panel shop-stage-enter"
      style={{ padding: 14, flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto' }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <div>
          <div style={{ fontSize: 22, fontWeight: 700, color: '#f5b935' }}>
            {tr(lang, 'shopTitle')}
            {shop.halfPrice && (
              <span className="num" style={{ marginLeft: 10, fontSize: 13, color: '#38c26d' }}>
                [半价签生效 50% OFF!]
              </span>
            )}
          </div>
          <div style={{ fontSize: 12, color: '#b4bec7' }}>{tr(lang, 'shopSub')}</div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="px-btn gold sm" disabled={money < shop.rerollCost} onClick={handleReroll}>
            {tr(lang, 'reroll')} (<span className="num">${shop.rerollCost}</span>)
          </button>
          <button
            className={`px-btn green ${tutorialStep === 'shop_ready' ? 'tut-glow' : ''}`}
            onClick={nextBlind}
          >
            {tr(lang, 'nextBlind')}
          </button>
        </div>
      </div>

      <div className="shop-grid">
        <div className="shop-section">
          <div style={{ fontWeight: 700, fontSize: 14 }}>词缀小丑（可点顶部 ◀ ▶ 调结算顺序）</div>
          <div className="shop-offers" key={`jokers-${rerollSeq}`}>
            {shop.jokers.length === 0 && (
              <div className={`shop-empty-rule-box ${noShopJokers ? 'challenge-lock' : ''}`}>
                {noShopJokers
                  ? `† ${tr(lang, 'noShopJokersHint')}`
                  : '全部小丑已拥有！'}
              </div>
            )}
            {shop.jokers.map((offer, idx) => {
              const def = JOKER_BY_ID[offer.id];
              const isNeg = Boolean(offer.isNegative);
              const cost = priceOf(def.price + (isNeg ? 3 : 0), 'joker');
              const tutHighlight = tutorialStep === 'shop_jokers' && !offer.sold;
              return (
                <div
                  key={`${offer.id}-${idx}`}
                  data-fx-id={`shop-joker-${idx}`}
                  className={`shop-joker-item shop-offer-card ${isNeg ? 'shop-joker-negative' : ''} ${tutHighlight ? 'tut-glow' : ''}`}
                  style={{ animationDelay: `${idx * 65}ms` }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 4 }}>
                      <div style={{ fontSize: 20, fontWeight: 700, color: isNeg ? '#7cf6ff' : '#f5b935' }}>
                        {def.glyph}
                      </div>
                      {isNeg && <span className="joker-ed-pill neg">NEG +1槽</span>}
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 13 }}>
                      {def.zh} <span style={{ fontSize: 10, color: '#9eb0c0' }}>{def.name}</span>
                    </div>
                    <div style={{ fontSize: 11, color: '#cbd5df', marginTop: 3, lineHeight: 1.3 }}>{def.desc}</div>
                  </div>
                  <button
                    className="px-btn sm gold"
                    disabled={offer.sold || money < cost}
                    onClick={() => {
                      const canFit = isNeg ? maxJokers > 0 : jokersCount < maxJokers;
                      if (!offer.sold && money >= cost && canFit) {
                        emitFx({
                          type: 'burst',
                          tone: isNeg ? 'xmult' : 'money',
                          selector: `[data-fx-id="shop-joker-${idx}"]`,
                          count: isNeg ? 18 : 14,
                        });
                      }
                      buyJoker(idx);
                    }}
                  >
                    {offer.sold ? '已售出' : <>购买 <span className="num">${cost}</span></>}
                  </button>
                </div>
              );
            })}
          </div>

          <div style={{ borderTop: '2px dashed #364757', marginTop: 10, paddingTop: 10 }}>
            <div style={{ fontWeight: 700, fontSize: 14, color: '#67c8ff' }}>星球卷轴 Planedoj（永久升级对应牌型！）</div>
            <div className="shop-offers" key={`planets-${rerollSeq}`}>
              {shop.planets.map((offer, idx) => {
                const p = PLANET_BY_RANK[offer.id];
                const cost = priceOf(p.price, 'planet');
                const curLv = handLevels[offer.id] ?? 1;
                return (
                  <div
                    key={`${offer.id}-${idx}`}
                    data-fx-id={`shop-planet-${idx}`}
                    className="shop-joker-item shop-offer-card"
                    style={{
                      borderColor: '#3687c7',
                      background: '#132436',
                      animationDelay: `${(idx + 2) * 65}ms`,
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: 20, fontWeight: 700, color: '#67c8ff' }}>{p.glyph}</span>
                        <span className="num" style={{ fontSize: 11, color: '#f5b935' }}>
                          Lv.{curLv} → Lv.{curLv + 1}
                        </span>
                      </div>
                      <div style={{ fontWeight: 700, fontSize: 13 }}>{p.zhName}</div>
                      <div className="num" style={{ fontSize: 11, color: '#b5e3ff', marginTop: 3 }}>
                        +{p.addChips} 筹码 / +{p.addMult} 倍率
                      </div>
                    </div>
                    <button
                      className="px-btn sm blue"
                      disabled={offer.sold || money < cost}
                      onClick={() => {
                        if (!offer.sold && money >= cost) {
                          emitFx({
                            type: 'burst',
                            tone: 'chips',
                            selector: `[data-fx-id="shop-planet-${idx}"]`,
                            count: 14,
                          });
                        }
                        buyPlanet(idx);
                      }}
                    >
                      {offer.sold ? '已升级' : <>升级 <span className="num">${cost}</span></>}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="shop-section" style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 14, color: '#f5b935' }}>
              密封补充包 Pakoj（撕开开盲盒 / 现场改造牌库！）
            </div>
            <div className="pack-shelf">
              {shop.packs.map((offer, idx) => {
                const def = BOOSTER_PACK_BY_ID[offer.id];
                const cost = priceOf(def.price, 'pack');
                const tutPack = tutorialStep === 'shop_pack' && offer.id === 'rulajpako' && !offer.sold;
                return (
                  <div
                    key={`${offer.id}-${idx}`}
                    data-fx-id={`shop-pack-${idx}`}
                    className={`booster-pack-card shop-offer-card ${offer.id === 'spektrapako' ? 'shop-pack-spectral' : ''} ${offer.sold ? 'sold' : ''} ${tutPack ? 'tut-glow' : ''}`}
                    style={{
                      borderColor: def.accent,
                      animationDelay: `${(idx + 1) * 75}ms`,
                      transition: 'transform 140ms ease-out',
                      willChange: 'transform',
                    }}
                    onMouseMove={(e) => handlePackMove(e, offer.sold)}
                    onMouseLeave={handlePackLeave}
                  >
                    <div className="booster-foil-strip" style={{ background: def.accent }} />
                    <div className="booster-glyph" style={{ color: def.accent }}>
                      {def.glyph}
                    </div>
                    <div style={{ fontWeight: 800, fontSize: 14 }}>{def.zh}</div>
                    <div style={{ fontSize: 10, color: '#9eb0c0', letterSpacing: 0.6 }}>{def.eo}</div>
                    <div style={{ fontSize: 11, color: '#d7e2ec', marginTop: 4, lineHeight: 1.35, flex: 1 }}>
                      {def.desc}
                    </div>
                    <button
                      className="px-btn sm gold"
                      style={{ width: '100%', marginTop: 5 }}
                      disabled={offer.sold || money < cost}
                      onClick={() => {
                        if (!offer.sold && money >= cost) {
                          emitFx({
                            type: 'burst',
                            tone: 'money',
                            selector: `[data-fx-id="shop-pack-${idx}"]`,
                            count: 12,
                          });
                        }
                        buyPack(idx);
                      }}
                    >
                      {offer.sold ? '已拆封' : <>撕开 <span className="num">${cost}</span></>}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {tutorialStep === null && (
            <div className="shop-voucher-card-wrap">
              {shop.voucher ? (() => {
                const vdef = VOUCHER_BY_ID[shop.voucher.id];
                if (!vdef) return null;
                const vcost = priceOf(vdef.price, 'voucher');
                const sold = shop.voucher.sold;
                return (
                  <div className={`shop-voucher-card ${sold ? 'sold' : ''}`} data-fx-id="shop-voucher" style={{ borderColor: vdef.accent }}>
                    <div className="shop-voucher-glyph" style={{ color: vdef.accent }}>{vdef.glyph}</div>
                    <div className="shop-voucher-body">
                      <div className="shop-voucher-head">{tr(lang, 'voucherTitle')}</div>
                      <div style={{ fontWeight: 800, fontSize: 13 }}>
                        {vdef.zh} <span style={{ fontSize: 10, color: '#9eb0c0' }}>{vdef.eo}</span>
                      </div>
                      <div style={{ fontSize: 11, color: '#e8dcc0', lineHeight: 1.3 }}>{vdef.desc}</div>
                    </div>
                    <button
                      className="px-btn sm gold"
                      disabled={sold || money < vcost}
                      onClick={() => {
                        if (!sold && money >= vcost) {
                          emitFx({ type: 'burst', tone: 'money', selector: '[data-fx-id="shop-voucher"]', count: 16 });
                        }
                        buyVoucher();
                      }}
                    >
                      {sold ? '已购入' : <>购买 <span className="num">${vcost}</span></>}
                    </button>
                  </div>
                );
              })() : (
                <div className="shop-voucher-card sold">
                  <div className="shop-voucher-body">已集齐全部永久优惠券！</div>
                </div>
              )}
            </div>
          )}

          <div style={{ borderTop: '2px dashed #364757', paddingTop: 6 }}>
            <div style={{ fontWeight: 700, fontSize: 14, color: '#d5a8ff' }}>构词与修牌卷轴（买进顶部槽，对局中使用）</div>
            <div className="shop-offers" key={`cons-${rerollSeq}`}>
              {shop.consumables.map((offer, idx) => {
                const def = CONSUMABLE_BY_ID[offer.id];
                const cost = priceOf(def.price, 'consumable');
                return (
                  <div
                    key={`${offer.id}-${idx}`}
                    data-fx-id={`shop-cons-${idx}`}
                    className="shop-joker-item shop-offer-card"
                    style={{
                      borderColor: '#7d4cb8',
                      background: '#211730',
                      width: 152,
                      animationDelay: `${(idx + 3) * 65}ms`,
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 18, fontWeight: 700, color: '#d5a8ff' }}>{def.glyph}</div>
                      <div style={{ fontWeight: 700, fontSize: 13 }}>{def.zh}</div>
                      <div style={{ fontSize: 10, color: '#d7cde6', marginTop: 3, lineHeight: 1.3 }}>{def.desc}</div>
                    </div>
                    <button
                      className="px-btn sm blue"
                      disabled={offer.sold || money < cost}
                      onClick={() => {
                        if (!offer.sold && money >= cost && consumablesCount < MAX_CONSUMABLES) {
                          emitFx({
                            type: 'burst',
                            tone: 'xmult',
                            selector: `[data-fx-id="shop-cons-${idx}"]`,
                            count: 12,
                          });
                        }
                        buyConsumable(idx);
                      }}
                    >
                      {offer.sold ? '已购入' : <>购买 <span className="num">${cost}</span></>}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
