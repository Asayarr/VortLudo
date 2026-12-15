import { JOKER_BY_ID } from '@/data/jokers';
import { CONSUMABLE_BY_ID } from '@/data/consumables';
import { useGameStore } from '@/engine/runStore';
import { WordCard } from './WordCard';

export function ShopView() {
  const shop = useGameStore((s) => s.shop);
  const money = useGameStore((s) => s.money);
  const buyJoker = useGameStore((s) => s.buyJoker);
  const buyConsumable = useGameStore((s) => s.buyConsumable);
  const pickPackCard = useGameStore((s) => s.pickPackCard);
  const rerollShop = useGameStore((s) => s.rerollShop);
  const nextBlind = useGameStore((s) => s.nextBlind);

  if (!shop) return null;

  return (
    <div className="px-panel" style={{ padding: 16, flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
        <div>
          <div style={{ fontSize: 24, fontWeight: 700, color: '#f5b935' }}>BUTIKO · 词缀商店</div>
          <div style={{ fontSize: 12, color: '#b4bec7' }}>买词缀小丑、构词卷轴，或抽词书卡包扩充你的世界语牌库</div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="px-btn gold sm" disabled={money < shop.rerollCost} onClick={rerollShop}>
            刷新商店 (<span className="num">${shop.rerollCost}</span>)
          </button>
          <button className="px-btn green" onClick={nextBlind}>
            进入下一盲注 ▶
          </button>
        </div>
      </div>

      <div className="shop-grid">
        <div className="shop-section">
          <div style={{ fontWeight: 700, fontSize: 15 }}>词缀小丑（可点顶部 ◀ ▶ 调结算顺序）</div>
          <div className="shop-offers">
            {shop.jokers.length === 0 && <div style={{ color: '#8b99a6', fontSize: 13 }}>全部小丑已拥有！</div>}
            {shop.jokers.map((offer, idx) => {
              const def = JOKER_BY_ID[offer.id];
              return (
                <div key={`${offer.id}-${idx}`} className="shop-joker-item">
                  <div>
                    <div style={{ fontSize: 22, fontWeight: 700, color: '#f5b935' }}>{def.glyph}</div>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>
                      {def.zh} <span style={{ fontSize: 11, color: '#9eb0c0' }}>{def.name}</span>
                    </div>
                    <div style={{ fontSize: 11, color: '#cbd5df', marginTop: 4, lineHeight: 1.35 }}>{def.desc}</div>
                  </div>
                  <button
                    className="px-btn sm gold"
                    disabled={offer.sold || money < def.price}
                    onClick={() => buyJoker(idx)}
                  >
                    {offer.sold ? '已售出' : <>购买 <span className="num">${def.price}</span></>}
                  </button>
                </div>
              );
            })}
          </div>

          <div style={{ borderTop: '2px dashed #364757', marginTop: 12, paddingTop: 10 }}>
            <div style={{ fontWeight: 700, fontSize: 15, color: '#d5a8ff' }}>构词卷轴（买进顶部卷轴槽，对局时点手牌使用）</div>
            <div className="shop-offers">
              {shop.consumables.map((offer, idx) => {
                const def = CONSUMABLE_BY_ID[offer.id];
                return (
                  <div
                    key={`${offer.id}-${idx}`}
                    className="shop-joker-item"
                    style={{ borderColor: '#7d4cb8', background: '#211730' }}
                  >
                    <div>
                      <div style={{ fontSize: 20, fontWeight: 700, color: '#d5a8ff' }}>{def.glyph}</div>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>{def.zh}</div>
                      <div style={{ fontSize: 11, color: '#d7cde6', marginTop: 4, lineHeight: 1.35 }}>{def.desc}</div>
                    </div>
                    <button
                      className="px-btn sm blue"
                      disabled={offer.sold || money < def.price}
                      onClick={() => buyConsumable(idx)}
                    >
                      {offer.sold ? '已购入' : <>购买 <span className="num">${def.price}</span></>}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="shop-section">
          <div style={{ fontWeight: 700, fontSize: 15 }}>词书补充包（$3 · 3 选 1 加入牌库）</div>
          {shop.packBought ? (
            <div style={{ fontSize: 12, color: '#38c26d', marginTop: 10 }}>本轮已挑选新词卡！</div>
          ) : (
            <div style={{ display: 'flex', gap: 10, marginTop: 10, flexWrap: 'wrap' }}>
              {shop.packChoices.map((card) => (
                <WordCard key={card.uid} card={card} revealZh onClick={() => pickPackCard(card.uid)} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
