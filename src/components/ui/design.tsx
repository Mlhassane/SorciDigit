//           height: 7px;
//           border-radius: 50%;
//           background: #8ee2b0;
//           box-shadow: 0 0 12px rgba(142,226,176,.8);
//         }

//         .sd-footer__caption {
//           color: rgba(255,255,255,.6);
//           font-size: 10px;
//         }

//         .sd-services {
//           display: flex;
//           flex-wrap: wrap;
//           justify-content: center;
//           gap: 9px;
//         }

//         .sd-services a {
//           display: inline-flex;
//           align-items: center;
//           gap: 5px;
//           padding: 8px 11px;
//           border: 1px solid rgba(255,255,255,.2);
//           border-radius: 999px;
//           color: rgba(255,255,255,.86);
//           font-size: 10px;
//           text-decoration: none;
//           transition: background .2s ease, border-color .2s ease;
//         }

//         .sd-services a:hover {
//           border-color: rgba(255,255,255,.6);
//           background: rgba(255,255,255,.12);
//         }

//         .sd-contact {
//           display: inline-flex;
//           align-items: center;
//           justify-self: end;
//           gap: 7px;
//           color: #fff;
//           font-size: 12px;
//           text-decoration: none;
//         }

//         @media (max-width: 850px) {
//           .sd-nav {
//             grid-template-columns: 1fr auto;
//           }
//           .sd-nav__links { display: none; }
//           .sd-footer {
//             grid-template-columns: 1fr auto;
//             align-items: center;
//           }
//           .sd-services {
//             grid-column: 1 / -1;
//             grid-row: 2;
//             justify-content: flex-start;
//           }
//           .sd-contact { grid-column: 2; grid-row: 1; }
//         }

//         @media (max-width: 560px) {
//           .sd-hero { min-height: 100svh; border-radius: 18px; }
//           .sd-hero__image { background-position: 38% center; }
//           .sd-nav { padding: 20px 19px; }
//           .sd-brand__mark { width: 32px; height: 32px; }
//           .sd-brand__name { font-size: 14px; }
//           .sd-nav__cta { padding: 10px 14px; font-size: 11px; }
//           .sd-content {
//             width: calc(100% - 34px);
//             padding: 55px 0 90px;
//             transform: translateY(-1vh);
//           }
//           .sd-eyebrow {
//             margin-bottom: 18px;
//             font-size: 8px;
//             letter-spacing: .15em;
//           }
//           .sd-title {
//             font-size: clamp(42px, 11.5vw, 62px);
//             line-height: 1.02;
//           }
//           .sd-description {
//             max-width: 340px;
//             margin: 19px auto 24px;
//             font-size: 14px;
//           }
//           .sd-desktop-break { display: none; }
//           .sd-button { min-height: 45px; padding: 0 17px; font-size: 11px; }
//           .sd-footer {
//             gap: 14px;
//             padding: 16px 18px 20px;
//           }
//           .sd-footer__caption { font-size: 9px; }
//           .sd-services { gap: 6px; }
//           .sd-services a { padding: 7px 9px; font-size: 9px; }
//           .sd-contact { font-size: 11px; }
//         }

//         @media (prefers-reduced-motion: reduce) {
//           .sd-hero *,
//           .sd-hero *::before,
//           .sd-hero *::after {
//             scroll-behavior: auto !important;
//             transition-duration: .01ms !important;
//             animation-duration: .01ms !important;
//             animation-iteration-count: 1 !important;
//           }
//         }
//       `}</style>
//     </main>
//   );
// }
