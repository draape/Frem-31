import { css } from '@/styled-system/css';
import { Section } from '@/components/section';
import { CalendarEmbed } from '@/components/calendar';
import { CallToAction } from '@/components/content/call-to-action';
import { Card } from '@/components/content/card';
import { CardList } from '@/components/content/card-list';
import { Image } from '@/components/content/image';
import { MapEmbed } from '@/components/content/map-embed';
import { RichText } from '@/components/content/rich-text';
import { Split } from '@/components/content/split';
import { Sponsors, type SponsorLogo } from '@/components/content/sponsors';
import { FeeTable, type FeeGroup } from '@/components/pricing/fee-table';
import { PricingTiers, type Tier } from '@/components/pricing/pricing-tiers';
import {
  pageHref,
  resolveLink,
  sanityImage,
  type CallToActionBlock,
  type CardSectionBlock,
  type ContentBlock,
  type EasyplayCalendarBlock,
  type FeeTableBlock,
  type ImageSectionBlock,
  type MapEmbedBlock,
  type PricingTierItem,
  type PricingTiersBlock,
  type SplitBlock,
  type SponsorsBlock,
  type TextBlock,
} from '@/lib/sanity';

type ContentBlocksProps = {
  blocks: ContentBlock[];
};

// Renders `page.content` in Studio order, each block through its component.
export function ContentBlocks({ blocks }: ContentBlocksProps) {
  return <>{blocks.map((block) => renderBlock(block))}</>;
}

function renderBlock(block: ContentBlock) {
  // `ContentBlock` includes a catch-all for unknown types, so `_type` doesn't
  // narrow the union on its own.
  switch (block._type) {
    case 'textBlock':
      return <TextBlockView key={block._key} block={block as TextBlock} />;
    case 'imageSection':
      return <ImageSectionView key={block._key} block={block as ImageSectionBlock} />;
    case 'mapEmbed':
      return <MapEmbedView key={block._key} block={block as MapEmbedBlock} />;
    case 'easyplayCalendar':
      return <EasyplayCalendarView key={block._key} block={block as EasyplayCalendarBlock} />;
    case 'split':
      return <SplitView key={block._key} block={block as SplitBlock} />;
    case 'cardSection':
      return <CardSectionView key={block._key} block={block as CardSectionBlock} />;
    case 'feeTable':
      return <FeeTableView key={block._key} block={block as FeeTableBlock} />;
    case 'callToAction':
      return <CallToActionView key={block._key} block={block as CallToActionBlock} />;
    case 'pricingTiers':
      return <PricingTiersView key={block._key} block={block as PricingTiersBlock} />;
    case 'sponsors':
      return <SponsorsView key={block._key} block={block as SponsorsBlock} />;
    default:
      return <DevPlaceholder key={block._key} label={`Unknown block: ${block._type}`} />;
  }
}

// Sponsors without a name or a resolvable logo are dropped; the name doubles
// as the logo's alt text, so a logo without one would be unlabelled.
function SponsorsView({ block }: { block: SponsorsBlock }) {
  const logos = (block.items ?? []).flatMap((item): SponsorLogo[] => {
    const image = sanityImage(item.logo, { maxWidth: 400 });
    if (!item.name || !image) {
      return [];
    }
    return [
      {
        key: item._key,
        name: item.name,
        src: image.src,
        width: image.width,
        height: image.height,
        href: item.url ?? undefined,
      },
    ];
  });

  if (logos.length === 0) {
    return <DevPlaceholder label="sponsors without any logos" />;
  }

  return <Sponsors title={block.title ?? undefined} logos={logos} />;
}

function TextBlockView({ block }: { block: TextBlock }) {
  return <RichText content={block.content ?? []} />;
}

function ImageSectionView({ block }: { block: ImageSectionBlock }) {
  // Same 16/9 box `Image` uses without dimensions, cropped around the hotspot.
  const image = sanityImage(block.image, { aspectRatio: 16 / 9 });
  if (!image) {
    return null;
  }

  return (
    <Section maxWidth="content" padding="sm">
      <Image
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        caption={block.caption ?? undefined}
      />
    </Section>
  );
}

// The Studio only accepts Google Maps embed URLs, but validation isn't
// enforced on every write; anything else would end up in an iframe.
const MAP_EMBED_PREFIX = 'https://www.google.com/maps/embed';

function MapEmbedView({ block }: { block: MapEmbedBlock }) {
  if (!block.url?.startsWith(MAP_EMBED_PREFIX) || !block.title) {
    return null;
  }

  return (
    <Section maxWidth="content" padding="sm">
      <MapEmbed src={block.url} title={block.title} />
    </Section>
  );
}

// The block only picks the pitch; URL and fallback live in `CalendarEmbed`.
// No vertical padding, like the hand-written page it replaces.
function EasyplayCalendarView({ block }: { block: EasyplayCalendarBlock }) {
  return (
    <Section maxWidth="layout" padding="none">
      <CalendarEmbed pitch={block.pitch} />
    </Section>
  );
}

function SplitView({ block }: { block: SplitBlock }) {
  const image = sanityImage(block.image, { aspectRatio: 4 / 3 });
  if (!image) {
    return <DevPlaceholder label="split without an image" />;
  }

  const link = block.cta?.label ? resolveLink(block.cta) : null;
  const cta =
    link && block.cta?.label
      ? { label: block.cta.label, href: link.href, external: link.newTab }
      : undefined;

  return (
    <Split
      kicker={block.kicker ?? undefined}
      title={block.title ?? ''}
      description={block.lead ?? undefined}
      image={{ src: image.src, alt: image.alt }}
      cta={cta}
      imageSide={block.imagePosition ?? 'left'}
    />
  );
}

function CardSectionView({ block }: { block: CardSectionBlock }) {
  // A card with no title of its own whose page is unpublished has nothing to show.
  const cards = (block.cards ?? []).filter((card) => card.title);
  if (cards.length === 0) {
    return null;
  }

  return (
    <CardList title={block.title ?? undefined}>
      {cards.map((card) => (
        <Card
          key={card._key}
          title={card.title ?? ''}
          description={card.description ?? undefined}
          link={
            card.href
              ? {
                  label: 'Les mer',
                  href: pageHref(card.href),
                  ariaLabel: `Les mer om ${card.title}`,
                }
              : undefined
          }
        />
      ))}
    </CardList>
  );
}

function FeeTableView({ block }: { block: FeeTableBlock }) {
  // Studio validation isn't enforced on every write; skip rows and groups
  // missing a required field, and the whole table if nothing is left.
  const groups: FeeGroup[] = (block.groups ?? []).flatMap((group) => {
    const rows = (group.rows ?? []).flatMap((row) =>
      row.label && row.price
        ? [{ key: row._key, label: row.label, price: row.price, note: row.note ?? undefined }]
        : []
    );
    return group.title && rows.length > 0 ? [{ key: group._key, title: group.title, rows }] : [];
  });
  if (groups.length === 0) {
    return null;
  }

  return <FeeTable groups={groups} />;
}

function CallToActionView({ block }: { block: CallToActionBlock }) {
  // The button is the point of the block: without a resolvable destination
  // (e.g. an unpublished page) or a label, leave the whole block out.
  const link = resolveLink(block.cta);
  if (!block.title || !link || !block.cta?.label) {
    return null;
  }

  return (
    <CallToAction
      title={block.title}
      description={block.description ?? undefined}
      cta={{ label: block.cta.label, href: link.href, external: link.newTab }}
      variant={block.variant ?? 'blue'}
    />
  );
}

function PricingTiersView({ block }: { block: PricingTiersBlock }) {
  // A tier needs a name and a price to be shown; an empty block renders nothing.
  const tiers = (block.tiers ?? []).filter((tier) => tier.name && tier.price).map(toTier);
  if (tiers.length === 0) {
    return null;
  }

  return <PricingTiers tiers={tiers} />;
}

function toTier(tier: PricingTierItem): Tier {
  // An internal link to an unpublished page resolves to null: no button.
  const link = tier.cta?.label ? resolveLink(tier.cta) : null;
  const cta =
    link && tier.cta?.label
      ? { label: tier.cta.label, href: link.href, external: link.newTab }
      : undefined;

  return {
    name: tier.name ?? '',
    price: tier.price ?? '',
    description: tier.description ?? undefined,
    features: tier.features?.length ? tier.features : undefined,
    cta,
    highlighted: tier.highlighted ?? undefined,
  };
}

// Visible in development so a missing mapping is noticed; nothing in production.
function DevPlaceholder({ label }: { label: string }) {
  if (process.env.NODE_ENV === 'production') {
    return null;
  }

  return (
    <Section maxWidth="content" padding="sm">
      <div className={placeholder}>{label}</div>
    </Section>
  );
}

const placeholder = css({
  p: '4',
  border: '2px dashed',
  borderColor: 'grey.300',
  borderRadius: 'lg',
  fontFamily: 'sans',
  fontSize: 'sm',
  color: 'grey.500',
});
