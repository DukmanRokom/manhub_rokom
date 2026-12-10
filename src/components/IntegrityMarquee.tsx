import { Box, Typography } from '@mui/material';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';

const MARQUEE_MESSAGES = [
  'Berani jujur itu hebat, dan berani melawan korupsi jauh lebih hebat.',
  'Wujudkan transparansi serta jadikan kejujuran sebagai budaya.',
  'Integritas merupakan investasi bangsa dan penyelamatan masa depan.',
];

function MarqueeSequence({ ariaHidden = false }: { ariaHidden?: boolean }) {
  return (
    <Box
      aria-hidden={ariaHidden}
      sx={{
        display: 'flex',
        alignItems: 'center',
        flexShrink: 0,
      }}
    >
      {MARQUEE_MESSAGES.map((text, index) => (
        <Box
          key={index}
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            whiteSpace: 'nowrap',
          }}
        >
          <Typography
            component="span"
            sx={{
              fontSize: { xs: '0.82rem', md: '0.88rem' },
              fontWeight: 700,
              color: '#c62828',
              letterSpacing: '0.01em',
            }}
          >
            {text}
          </Typography>
          <Box
            component="span"
            sx={{
              mx: 3,
              width: 6,
              height: 6,
              borderRadius: '50%',
              backgroundColor: '#ef4444',
              display: 'inline-block',
              flexShrink: 0,
            }}
          />
        </Box>
      ))}
    </Box>
  );
}

/**
 * Seamless looping integrity marquee strip displayed above the Dashboard hero section.
 */
export default function IntegrityMarquee() {
  return (
    <Box
      role="region"
      aria-label="Pesan Integritas"
      sx={{
        mb: 2.5,
        px: { xs: 1.5, md: 2 },
        py: 1.1,
        borderRadius: 2.5,
        background: 'linear-gradient(90deg, #fff5f5 0%, #fef2f2 50%, #fff5f5 100%)',
        border: '1px solid rgba(220, 38, 38, 0.24)',
        boxShadow: '0 2px 12px rgba(185, 28, 28, 0.08)',
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        overflow: 'hidden',
      }}
    >
      <Box
        sx={{
          width: 28,
          height: 28,
          borderRadius: '8px',
          background: 'linear-gradient(135deg, #b91c1c 0%, #ef4444 100%)',
          color: '#ffffff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          boxShadow: '0 2px 6px rgba(185, 28, 28, 0.25)',
        }}
      >
        <VerifiedUserIcon sx={{ fontSize: 17 }} />
      </Box>

      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          overflow: 'hidden',
          maskImage:
            'linear-gradient(to right, transparent 0%, black 20px, black calc(100% - 20px), transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to right, transparent 0%, black 20px, black calc(100% - 20px), transparent 100%)',
        }}
      >
        <Box className="marquee-track">
          <MarqueeSequence />
          <MarqueeSequence ariaHidden />
        </Box>
      </Box>
    </Box>
  );
}
