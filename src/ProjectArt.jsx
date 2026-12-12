import React from 'react';

function PhoneStatusBar({ time = '11:42' }) {
  return <div className="mp-status" aria-hidden="true">
    <span className="mp-time">{time}</span>
    <span className="mp-camera" />
    <svg className="mp-indicators" viewBox="0 0 52 12" fill="currentColor">
      <rect x=".5" y="7.5" width="2.4" height="3" rx=".5" />
      <rect x="4" y="5.5" width="2.4" height="5" rx=".5" />
      <rect x="7.5" y="3.5" width="2.4" height="7" rx=".5" />
      <rect x="11" y="1.5" width="2.4" height="9" rx=".5" />
      <path d="M17.4 4q6.3-5.2 12.6 0M19.8 6.4q3.9-3.2 7.8 0M22.1 8.7q1.6-1.4 3.2 0"
        fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="23.7" cy="10" r=".8" />
      <rect x="34.6" y="1.9" width="14.6" height="8.2" rx="2" fill="none" stroke="currentColor" />
      <rect x="36" y="3.3" width="10" height="5.4" rx="1" />
      <rect x="50" y="4.4" width="1.5" height="3.2" rx=".75" />
    </svg>
  </div>;
}

const tracks = [
  {
    title: 'Midnight Protocol',
    artist: 'Night Signal',
    cover: './images/sonexa-midnight-protocol-256.webp',
    cover2x: './images/sonexa-midnight-protocol.webp',
    thumb: './images/sonexa-midnight-protocol-thumb.webp',
    duration: '3:42'
  },
  {
    title: 'Afterglow',
    artist: 'Vela',
    cover: './images/sonexa-afterglow-256.webp',
    cover2x: './images/sonexa-afterglow.webp',
    thumb: './images/sonexa-afterglow-thumb.webp',
    duration: '4:08'
  },
  {
    title: 'Blue Hour',
    artist: 'Low Atlas',
    cover: './images/sonexa-blue-hour-thumb.webp',
    thumb: './images/sonexa-blue-hour-thumb.webp',
    duration: '3:16'
  },
];

function TrackRow({ track }) {
  return <div className="track-row">
    <img src={track.thumb} alt="" width="160" height="160" decoding="async" />
    <div><strong>{track.title}</strong><small>{track.artist}</small></div>
    <span>{track.duration}</span>
  </div>;
}

export const artwork = {
sonexa: (
<div className="tile-art bp-art" aria-hidden="true">
        <div className="phone-stage">
          <div className="mock-phone phone-back-left">
            <PhoneStatusBar time="10:24" />
            <strong className="music-heading">Discover</strong>
            <div
              className="mix-cover"
              style={{
                backgroundImage: `linear-gradient(90deg, #291a13aa, transparent 80%), url(${tracks[1].cover})`,
              }}
            >
              <small>SONEXA MIX</small>
              <strong>After<br />hours.</strong>
            </div>
            <strong className="music-subhead">Featured tracks</strong>
            {tracks.slice(0, 2).map(track => <TrackRow key={track.title} track={track} />)}
          </div>

          <div className="mock-phone phone-center">
            <PhoneStatusBar time="11:42" />
            <div className="player-heading"><span>⌄</span> Sonexa <span>···</span></div>
            <img
              className="player-cover"
              src={tracks[0].cover}
              srcSet={`${tracks[0].cover} 256w, ${tracks[0].cover2x} 480w`}
              sizes="(max-width:760px) 22vw, 15vw"
              width="480"
              height="480"
              decoding="async"
              fetchPriority="high"
              alt=""
            />
            <div className="player-title"><strong>{tracks[0].title}</strong><small>{tracks[0].artist}</small></div>
            <div className="player-timeline"><i /><small>1:24</small><small>−2:18</small></div>
            <svg className="transport" viewBox="0 0 160 22" fill="currentColor" aria-hidden="true">
              <path d="M5 11 16 3v7l10-7v16l-10-7v7zM155 11l-11-8v7l-10-7v16l10-7v7z" />
              <rect x="72" y="1" width="6" height="20" rx="1.5" /><rect x="82" y="1" width="6" height="20" rx="1.5" />
            </svg>
          </div>

          <div className="mock-phone phone-back-right">
            <PhoneStatusBar time="12:15" />
            <strong className="music-heading">Queue</strong>
            <strong className="music-subhead">Now playing</strong>
            <TrackRow track={tracks[0]} />
            <strong className="music-subhead">Up next</strong>
            {tracks.slice(1).map(track => <TrackRow key={track.title} track={track} />)}
          </div>
        </div>
      </div>
),
retrokey: (
<div className="tile-art teal-art" aria-hidden="true">
        <div className="teal-pattern"></div>
        <div className="teal-devices">
          <div className="td-card td-main">
            <span className="td-tag">JAVA OOP · MIRROR ENGINE</span>
            <div className="td-prompt">
              <small>MIRROR INPUT</small>
              <code>O R T E R</code>
            </div>
            <div className="td-keys">
              <span>R</span><span>E</span><span>T</span><span>R</span><span>O</span>
            </div>
            <div className="td-meter">
              <small>WPM Velocity</small>
              <strong>94 WPM · 98%</strong>
            </div>
          </div>
          <div className="td-card td-side">
            <span className="td-tag">JDBC · MYSQL</span>
            <div className="td-rows">
              <div><span>#01</span><strong>Harsh</strong><em>100%</em></div>
              <div><span>#02</span><strong>Reflex</strong><em>98%</em></div>
              <div><span>#03</span><strong>Mirror</strong><em>96%</em></div>
              <div><span>#04</span><strong>Servlet</strong><em>95%</em></div>
            </div>
          </div>
        </div>
      </div>
),
xiwat: (
<div className="tile-art ev-art" aria-hidden="true">
        <div className="ev-grid-plane">
          <div className="watch-ring">
            <div className="watch-face">
              <span className="hand h-hour"></span>
              <span className="hand h-min"></span>
              <span className="watch-dot"></span>
            </div>
          </div>
          <div className="ev-pill">Live Cart · Filter State</div>
        </div>
      </div>
),
focuslock: (
<div className="tile-art life-art" aria-hidden="true">
        <div className="lock-board">
          <div className="lock-card active">
            <span className="lc-status">LOCKED IN</span>
            <strong>Ship Sprint Deliverable</strong>
            <div className="lc-bar"><span></span></div>
          </div>
          <div className="lock-card muted">
            <span className="lc-status">QUEUED</span>
            <strong>Review DSA Trees &amp; DP</strong>
          </div>
        </div>
      </div>
),
algobuddy: (
<div className="tile-art pk-art" aria-hidden="true">
        <svg className="algo-svg" viewBox="0 0 360 220" fill="none">
          <path className="algo-edge e1" d="M60 140 C110 140, 120 55, 180 55" />
          <path className="algo-edge e2" d="M180 55 C240 55, 250 130, 300 130" />
          <path className="algo-edge e3" d="M60 140 C130 140, 210 130, 300 130" />
          <circle className="algo-node n1" cx="60" cy="140" r="14" />
          <circle className="algo-node n2" cx="180" cy="55" r="16" />
          <circle className="algo-node n3" cx="300" cy="130" r="14" />
          <circle className="algo-pulse" cx="60" cy="140" r="6" />
        </svg>
      </div>
)
};
