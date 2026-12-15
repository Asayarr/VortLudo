import { JOKER_BY_ID } from '@/data/jokers';
import { useGameStore } from '@/engine/runStore';
import { WordCard } from './WordCard';

const ED_INFO = {
  foil: { name: '闪箔强化卷轴', desc: '随机将牌库中 1 张基础词卡升级为闪箔（+50 筹码）' },
  holo: { name: '全息强化卷轴', desc: '随机将牌库中 1 张基础词卡升级为全息（+10 倍率）' },
  polychrome: { name: '多彩强化卷轴', desc: '随机将牌库中 1 张基础词卡升级为多彩（倍率 ×1.5）' },
  base: { name: '强化卷轴', desc: '' },
};

export function ShopView() {
  const shop = useGameStore((s) => s.shop);
  const money = useGameStore((s) => s.money);
  const buyJoker = useGameStore((s) => s.buyJoker);
  const pickPackCard = useGameStore((s) => s.pickPackCard);
  const buyEnhance = useGameStore((s) => s.buyEnhance);
  const rerollShop = useGameStore((s) => s.rerollShop);
  const nextBlind = useGameStore((s) => s.nextBlind);

  if (!shop) return null;
  const ed = ED_INFO[shop.enhanceEdition];

  return (
    <div className="px-panel" style={{ padding: 16, flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
        <div>
          <div style={{ fontSize: 24, fontWeight: 700, color: '#f5b935' }}>BUTIKO · 词缀商店</div>
          <div style={{ fontSize: 12, color: '#b4bec7' }}>用金币买词缀小丑、扩充新词卡或给词卡镀膜</div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="px-btn gold sm" disabled={money < shop.rerollCost} onClick={rerollShop}>
            刷新商店 (${shop.rerollCost})
          </button>
          <button className="px-btn green" onClick={nextBlind}>
            进入下一盲注 ▶
          </button>
        </div>
      </div>

      <div className="shop-grid">
        <div className="shop-section">
          <div style={{ fontWeight: 700, fontSize: 15 }}>词缀小丑（可拖拽/点击顶部槽位调序）</div>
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
                    {offer.sold ? '已售出' : `购买 $${def.price}`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="shop-section" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>词书补充包（$3 · 3 选 1 加入牌库）</div>
            {shop.packBought ? (
              <div style={{ fontSize: 12, color: '#38c26d', marginTop: 8 }}>本轮已挑选新词卡！</div>
            ) : (
              <div style={{ display: 'flex', gap: 10, marginTop: 10, flexWrap: 'wrap' }}>
                {shop.packChoices.map((card) => (
                  <WordCard
                    key={card.uid}
                    card={card}
                    revealZh
                    onClick={() => pickPackCard(card.uid)}
                  />
                ))}
              </div>
            )}
          </div>

          <div style={{ borderTop: '2px dashed #364757', paddingTop: 10 }}>
            <div style={{ fontWeight: 700, fontSize: 15 }}>{ed.name}</div>
            <div style={{ fontSize: 12, color: '#b4bec7', margin: '4px 0 8px' }}>{ed.desc}</div>
            <button
              className="px-btn sm blue"
              disabled={shop.enhanceBought || money < shop.enhancePrice}
              onClick={buyEnhance}
            >
              {shop.enhanceBought ? '已强化' : `立即强化 $${shop.enhancePrice}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
