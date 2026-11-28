import NextImage from 'next/image';
import { sva } from '@/styled-system/css';
import { Section } from '@/components/section';

export type SponsorLogo = {
  key: string;
  name: string;
  src: string;
  width: number;
  height: number;
  href?: string;
};

type SponsorsProps = {
  title?: string;
  logos: SponsorLogo[];
};

// A row of sponsor and partner logos. Each logo's alt text is the sponsor's
// name, and a logo with a website links to it in a new tab.
export function Sponsors({ title, logos }: SponsorsProps) {
  const s = styles();

  return (
    <Section maxWidth="layout" padding="md">
      {title && <h2 className={s.title}>{title}</h2>}
      <ul className={s.list}>
        {logos.map((logo) => {
          const image = (
            <NextImage
              src={logo.src}
              alt={logo.name}
              width={logo.width}
              height={logo.height}
              sizes="200px"
              className={s.logo}
            />
          );

          return (
            <li key={logo.key} className={s.item}>
              {logo.href ? (
                <a href={logo.href} target="_blank" rel="noopener noreferrer" className={s.link}>
                  {image}
                </a>
              ) : (
                image
              )}
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

const styles = sva({
  slots: ['title', 'list', 'item', 'link', 'logo'],
  base: {
    title: {
      fontFamily: 'serif',
      fontSize: '2xl',
      fontWeight: 'bold',
      color: 'grey.950',
      lineHeight: '1.2',
      mb: '6',
    },
    list: {
      display: 'flex',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: '8',
      listStyle: 'none',
      p: '0',
      m: '0',
    },
    item: {
      display: 'flex',
      alignItems: 'center',
    },
    link: {
      display: 'block',
    },
    // Logos vary wildly in aspect ratio, so cap the height and let the width
    // follow, never cropping a logo.
    logo: {
      display: 'block',
      h: '16',
      w: 'auto',
      maxW: '48',
      objectFit: 'contain',
    },
  },
});
