import type { Metadata } from 'next'
import { JsonLd } from '@/components/json-ld'
import { RankEmblem } from '@/components/rank-emblem'
import { absoluteUrl } from '@/lib/site'
import { PageHeader } from '@/components/page-header'
import { getStoreProducts } from '@/lib/store'
import { formatNumber } from '@/lib/format'
import { RelatedLinks } from '@/components/related-links'
import { pageMetadata } from '@/lib/seo'

export const revalidate = 60
export const metadata: Metadata = pageMetadata({
  title: 'فروشگاه ماینکرفت',
  description: 'فروشگاه NexvorDev برای پکیج‌ها و رنک‌های حمایتی سرور ماینکرفت. وضعیت خرید آنلاین و محصولات را از این صفحه دنبال کن.',
  path: '/store'
})

type Item = { id: string; name: string; description: string; price: number; currency: string; popular: boolean }

const currencyLabel: Record<string, string> = { COINS: 'سکه', TOMAN: 'تومان' }

// Icon and the in-game prefix gradient of each rank (from the LuckPerms prefixes).
const rankStyle: Record<string, { icon: string; colors: string[] }> = {
  VIP: { icon: '🎖️', colors: ['#8FF7FF', '#4DB5FF', '#4D7CFF'] },
  'VIP+': { icon: '🎖️', colors: ['#5CF2FF', '#5CB9FF', '#6C8CFF', '#8B6BFF'] },
  MVP: { icon: '🏆', colors: ['#FFF08A', '#FFC93D', '#FF8F3D'] },
  'MVP+': { icon: '🏆', colors: ['#FFC247', '#FF9253', '#FF666A', '#FF3D8B'] },
  ELITE: { icon: '💎', colors: ['#FF7AD9', '#D363F6', '#986BFF', '#608EFF', '#3DC8FF'] },
  LEGEND: { icon: '👑', colors: ['#FFF3B0', '#FFE06A', '#FFC935', '#FFAA22', '#FF8528', '#FF5E3A'] },
  NEXVOR: { icon: '⚡', colors: ['#5CD6FF', '#7B9FFF', '#A572F8', '#E956E2', '#FF65A8', '#FF8A5C'] }
}

async function loadItems(): Promise<Item[]> {
  try {
    const rows = await getStoreProducts()
    if (rows.length) {
      return rows.map((r) => ({
        id: r.id, name: r.name, description: r.description ?? '', price: r.price, currency: r.currency, popular: r.popular
      }))
    }
  } catch (error) {
    console.error('[store] could not load products:', error)
  }
  return []
}

export default async function StorePage() {
  const items = await loadItems()

  const priced = items.filter((item) => item.price > 0 && item.currency === 'TOMAN')
  const structured = priced.length
    ? {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'رنک‌های NexvorDev',
        itemListElement: priced.map((item, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          item: {
            '@type': 'Product',
            name: `رنک ${item.name} سرور NexvorDev`,
            description: item.description || `رنک ${item.name} در سرور ماینکرفت NexvorDev`,
            brand: { '@type': 'Brand', name: 'NexvorDev' },
            offers: { '@type': 'Offer', priceCurrency: 'IRR', price: String(item.price * 10), availability: 'https://schema.org/InStock', url: absoluteUrl('/store') }
          }
        }))
      }
    : null

  return (
    <>
      {structured && <JsonLd data={structured} />}
      <PageHeader
        title="فروشگاه"
        path="/store"
        lead="پکیج‌های حمایتی NexvorDev. خرید آنلاین هنوز فعال نشده و به‌زودی از همین صفحه انجام می‌شود."
      />
      <div className="container">
        {items.length === 0 && (
          <p className="empty">پکیج‌ها هنوز اضافه نشده‌اند. به‌زودی رنک‌ها و پکیج‌های حمایتی اینجا نمایش داده می‌شوند.</p>
        )}
        <ul className="tiers">
          {items.map((item) => (
            <li
              key={item.id}
              className="tier tier-rank"
              style={{ '--rank-grad': `linear-gradient(90deg, ${(rankStyle[item.name]?.colors ?? ['#B9A9F2', '#8F7BE0']).join(', ')})`, '--rank-color': (rankStyle[item.name]?.colors ?? ['#B9A9F2'])[Math.floor(((rankStyle[item.name]?.colors.length ?? 1) - 1) / 2)] } as React.CSSProperties}
            >
              {item.popular && <span className="tier-flag">پیشنهادی</span>}
              <RankEmblem name={item.name} />
              <h2>{item.name}</h2>
              <p>{item.description}</p>
              <p className="tier-price">
                {item.price > 0 ? (
                  <>
                    <span className="game-num">{formatNumber(item.price)}</span>
                    <span>{currencyLabel[item.currency] ?? item.currency}</span>
                  </>
                ) : (
                  <span>قیمت به‌زودی</span>
                )}
              </p>
              <button className="btn btn-ghost btn-block" type="button" disabled>به‌زودی</button>
            </li>
          ))}
        </ul>
        {items.length > 0 && (
          <p className="store-note">خرید آنلاین هنوز فعال نیست. برای خرید رنک از بخش <a href="/support">پشتیبانی</a> پیام بده.</p>
        )}
      </div>
      <RelatedLinks keys={['rules', 'support', 'status']} />
    </>
  )
}
