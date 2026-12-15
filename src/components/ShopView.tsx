import { JOKER_BY_ID } from '@/data/jokers';
import { CONSUMABLE_BY_ID } from '@/data/consumables';
import { PLANET_BY_RANK } from '@/data/planets';
import { shopPrice, useGameStore } from '@/engine/runStore';
import { tr } from '@/i18n/strings';
import { WordCard } from './WordCard';

export function ShopView() {
  const shop = useGameStore((s) => s.shop);
  const money = useGameStore((s) => s.money);
  const handLevels = useGameStore((s) => s.handLevels);
  const lang = useGameStore((s) => s.save.settings.lang);
  const buyJoker = useGameStore((s) => s.buyJoker);
  const buyConsumable = useGameStore((s) => s.buyConsumable);
  const buyPlanet = useGameStore((s) => s.buyPlanet);
  const pickPackCard = useGameStore((s) => s.pickPackCard);
  const rerollShop = useGameStore((s) => s.rerollShop);
  const nextBlind = useGameStore((s) => s.nextBlind);

  if (!shop) return null;
  const packCost = shopPrice(3, shop.halfPrice);

  return (
    <div className="px-panel" style={{ padding: 14, flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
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
          <button className="px-btn gold sm" disabled={money < shop.rerollCost} onClick={rerollShop}>
            {tr(lang, 'reroll')} (<span className="num">${shop.rerollCost}</span>)
          </button>
          <button className="px-btn green" onClick={nextBlind}>
            {tr(lang, 'nextBlind')}
          </button>
        </div>
      </div>

      <div className="shop-grid">
        <div className="shop-section">
          <div style={{ fontWeight: 700, fontSize: 14 }}>词缀小丑（可点顶部 ◀ ▶ 调结算顺序）</div>
          <div className="shop-offers">
            {shop.jokers.length === 0 && <div style={{ color: '#8b99a6', fontSize: 13 }}>全部小丑已拥有！</div>}
            {shop.jokers.map((offer, idx) => {
              const def = JOKER_BY_ID[offer.id];
              const cost = shopPrice(def.price, shop.halfPrice);
              return (
                <div key={`${offer.id}-${idx}`} className="shop-joker-item">
                  <div>
                    <div style={{ fontSize: 20, fontWeight: 700, color: '#f5b935' }}>{def.glyph}</div>
                    <div style={{ fontWeight: 700, fontSize: 13 }}>
                      {def.zh} <span style={{ fontSize: 10, color: '#9eb0c0' }}>{def.name}</span>
                    </div>
                    <div style={{ fontSize: 11, color: '#cbd5df', marginTop: 3, lineHeight: 1.3 }}>{def.desc}</div>
                  </div>
                  <button className="px-btn sm gold" disabled={offer.sold || money < cost} onClick={() => buyJoker(idx)}>
                    {offer.sold ? '已售出' : <>购买 <span className="num">${cost}</span></>}
                  </button>
                </div>
              );
            })}
          </div>

          <div style={{ borderTop: '2px dashed #364757', marginTop: 10, paddingTop: 10 }}>
            <div style={{ fontWeight: 700, fontSize: 14, color: '#67c8ff' }}>星球卷轴 Planedoj（永久升级对应牌型！）</div>
            <div className="shop-offers">
              {shop.planets.map((offer, idx) => {
                const p = PLANET_BY_RANK[offer.id];
                const cost = shopPrice(p.price, shop.halfPrice);
                const curLv = handLevels[offer.id] ?? 1;
                return (
                  <div
                    key={`${offer.id}-${idx}`}
                    className="shop-joker-item"
                    style={{ borderColor: '#3687c7', background: '#132436' }}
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
                    <button className="px-btn sm blue" disabled={offer.sold || money < cost} onClick={() => buyPlanet(idx)}>
                      {offer.sold ? '已升级' : <>升级 <span className="num">${cost}</span></>}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="shop-section" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 14 }}>
              词书补充包（<span className="num">${packCost}</span> · 3 选 1 加入牌库）
            </div>
            {shop.packBought ? (
              <div style={{ fontSize: 12, color: '#38c26d', marginTop: 8 }}>本轮已挑选新词卡！</div>
            ) : (
              <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                {shop.packChoices.map((card) => (
                  <WordCard key={card.uid} card={card} revealZh onClick={() => pickPackCard(card.uid)} />
                ))}
              </div>
            )}
          </div>

          <div style={{ borderTop: '2px dashed #364757', paddingTop: 10 }}>
            <div style={{ fontWeight: 700, fontSize: 14, color: '#d5a8ff' }}>构词卷轴（买进顶部槽，对局中使用）</div>
            <div className="shop-offers">
              {shop.consumables.map((offer, idx) => {
                const def = CONSUMABLE_BY_ID[offer.id];
                const cost = shopPrice(def.price, shop.halfPrice);
                return (
                  <div
                    key={`${offer.id}-${idx}`}
                    className="shop-joker-item"
                    style={{ borderColor: '#7d4cb8', background: '#211730', width: 142 }}
                  >
                    <div>
                      <div style={{ fontSize: 18, fontWeight: 700, color: '#d5a8ff' }}>{def.glyph}</div>
                      <div style={{ fontWeight: 700, fontSize: 13 }}>{def.zh}</div>
                      <div style={{ fontSize: 10, color: '#d7cde6', marginTop: 3, lineHeight: 1.3 }}>{def.desc}</div>
                    </div>
                    <button
                      className="px-btn sm blue"
                      disabled={offer.sold || money < cost}
                      onClick={() => buyConsumable(idx)}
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
