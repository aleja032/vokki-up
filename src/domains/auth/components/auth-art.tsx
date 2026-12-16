import Image from 'next/image';
import { cn } from '@/lib/utils';
import { authArtCards } from '../auth-art.data';
import { authMessages } from '../messages';
import './auth-art.css';

export function AuthArt() {
  const messages = authMessages.art;

  return (
    <div className="auth-art">
      <div className="auth-art__scene" aria-hidden="true">
        <Image
          alt=""
          className="auth-art__world"
          fill
          priority
          sizes="(min-width: 900px) 52vw, 100vw"
          src="/images/world-daily.png"
          unoptimized
        />
        <span className="auth-art__shade" />
        <span className="auth-art__glow" />
        {authArtCards.map(card => (
          <span
            className={cn('auth-art__card', card.className)}
            key={card.word}
          >
            <b className="auth-art__word">{card.word}</b>
            <i className="auth-art__meaning">{card.meaning}</i>
          </span>
        ))}
        <span className="auth-art__star auth-art__star--lavender motion-twinkle">
          ✦
        </span>
        <span className="auth-art__star auth-art__star--mint motion-twinkle">
          ✦
        </span>
      </div>
      <div className="auth-art__stage" aria-hidden="true">
        <Image
          alt=""
          className="auth-art__mascot motion-mascot-bob"
          height={587}
          priority
          src="/images/noma.png"
          width={700}
        />
        <p className="auth-art__bubble">{messages.bubble}</p>
      </div>
      <div className="auth-art__caption">
        <p className="auth-art__kicker">{messages.kicker}</p>
        <p className="auth-art__headline">
          {messages.headlineStart}{' '}
          <span className="auth-art__accent">{messages.headlineAccent}</span>{' '}
          {messages.headlineEnd}
        </p>
        <p className="auth-art__text">{messages.text}</p>
      </div>
    </div>
  );
}
