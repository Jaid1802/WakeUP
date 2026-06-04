const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, 'src/app/components/QuestBoard.tsx');
let content = fs.readFileSync(file, 'utf8');

// Replace the old header outer div (flex row) with a position:relative version
const OLD = `        <div style={{
          background: \`linear-gradient(135deg, rgba(5,15,35,0.9) 0%, \${tab.accentDim} 100%)\`,
          border: \`1px solid \${tab.border}\`,
          borderRadius: 14,
          padding: '16px 20px',
          boxShadow: \`0 0 30px \${tab.accentDim}, inset 0 1px 0 rgba(255,255,255,0.05)\`,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          {/* Prev arrow */}
          <button
            onClick={prev}
            disabled={tabIndex === 0}
            style={{
              width: 36, height: 36, borderRadius: '50%', border: \`1px solid \${tabIndex === 0 ? 'rgba(255,255,255,0.08)' : tab.border}\`,
              background: tabIndex === 0 ? 'transparent' : tab.accentDim,
              color: tabIndex === 0 ? 'rgba(255,255,255,0.2)' : tab.accent,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: tabIndex === 0 ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s', flexShrink: 0,
            }}
          >
            <ChevronLeft size={18} />
          </button>

          {/* Center */}
          <div style={{ textAlign: 'center', flex: 1, padding: '0 12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 4 }}>
              <span style={{ fontSize: 20 }}>{tab.emoji}</span>
              <h2 style={{ fontSize: 16, fontWeight: 900, letterSpacing: '0.18em', color: tab.accent, textTransform: 'uppercase', fontFamily: 'monospace', margin: 0, textShadow: \`0 0 20px \${tab.accent}60\` }}>
                {tab.label}
              </h2>
            </div>
            <p style={{ fontSize: 10, color: 'rgba(160,180,200,0.5)', fontFamily: 'monospace', letterSpacing: '0.15em', margin: '0 0 8px' }}>
              {tab.sub}
            </p>
            {/* Dots */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: 6 }}>
              {TABS.map((t, i) => (
                <button
                  key={i}
                  onClick={() => goTo(i, i > tabIndex ? 'left' : 'right')}
                  style={{
                    height: 5, borderRadius: 3,
                    width: i === tabIndex ? 22 : 6,
                    background: i === tabIndex ? tab.accent : 'rgba(255,255,255,0.15)',
                    border: 'none', cursor: 'pointer', padding: 0,
                    transition: 'all 0.3s ease',
                    boxShadow: i === tabIndex ? \`0 0 8px \${tab.accent}\` : 'none',
                  }}
                />
              ))}
            </div>
          </div>

          {/* Next arrow */}
          <button
            onClick={next}
            disabled={tabIndex === TABS.length - 1}
            style={{
              width: 36, height: 36, borderRadius: '50%', border: \`1px solid \${tabIndex === TABS.length - 1 ? 'rgba(255,255,255,0.08)' : tab.border}\`,
              background: tabIndex === TABS.length - 1 ? 'transparent' : tab.accentDim,
              color: tabIndex === TABS.length - 1 ? 'rgba(255,255,255,0.2)' : tab.accent,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: tabIndex === TABS.length - 1 ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s', flexShrink: 0,
            }}
          >
            <ChevronRight size={18} />
          </button>
        </div>`;

const NEW = `        <div style={{
          position: 'relative',
          background: \`linear-gradient(135deg, rgba(5,15,35,0.9) 0%, \${tab.accentDim} 100%)\`,
          border: \`1px solid \${tab.border}\`,
          borderRadius: 14,
          padding: '20px 60px',
          boxShadow: \`0 0 30px \${tab.accentDim}, inset 0 1px 0 rgba(255,255,255,0.05)\`,
          minHeight: 90,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          {/* ← Prev – pinned left-center */}
          <button
            onClick={prev}
            disabled={tabIndex === 0}
            style={{
              position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
              width: 36, height: 36, borderRadius: '50%',
              border: \`1px solid \${tabIndex === 0 ? 'rgba(255,255,255,0.08)' : tab.border}\`,
              background: tabIndex === 0 ? 'transparent' : tab.accentDim,
              color: tabIndex === 0 ? 'rgba(255,255,255,0.15)' : tab.accent,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: tabIndex === 0 ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s',
              boxShadow: tabIndex === 0 ? 'none' : \`0 0 12px \${tab.accent}50\`,
            }}
          >
            <ChevronLeft size={18} />
          </button>

          {/* Center – truly centered */}
          <div style={{ textAlign: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 4 }}>
              <span style={{ fontSize: 20 }}>{tab.emoji}</span>
              <h2 style={{ fontSize: 16, fontWeight: 900, letterSpacing: '0.18em', color: tab.accent, textTransform: 'uppercase', fontFamily: 'monospace', margin: 0, textShadow: \`0 0 20px \${tab.accent}60\` }}>
                {tab.label}
              </h2>
            </div>
            <p style={{ fontSize: 10, color: 'rgba(160,180,200,0.45)', fontFamily: 'monospace', letterSpacing: '0.15em', margin: '0 0 8px' }}>
              {tab.sub}
            </p>
            {/* Dots */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: 6 }}>
              {TABS.map((_, i) => (
                <button
                  key={i}
                  onClick={() => goTo(i, i > tabIndex ? 'left' : 'right')}
                  style={{
                    height: 5, borderRadius: 3,
                    width: i === tabIndex ? 22 : 6,
                    background: i === tabIndex ? tab.accent : 'rgba(255,255,255,0.15)',
                    border: 'none', cursor: 'pointer', padding: 0,
                    transition: 'all 0.3s ease',
                    boxShadow: i === tabIndex ? \`0 0 8px \${tab.accent}\` : 'none',
                  }}
                />
              ))}
            </div>
          </div>

          {/* → Next – pinned right-center */}
          <button
            onClick={next}
            disabled={tabIndex === TABS.length - 1}
            style={{
              position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
              width: 36, height: 36, borderRadius: '50%',
              border: \`1px solid \${tabIndex === TABS.length - 1 ? 'rgba(255,255,255,0.08)' : tab.border}\`,
              background: tabIndex === TABS.length - 1 ? 'transparent' : tab.accentDim,
              color: tabIndex === TABS.length - 1 ? 'rgba(255,255,255,0.15)' : tab.accent,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: tabIndex === TABS.length - 1 ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s',
              boxShadow: tabIndex === TABS.length - 1 ? 'none' : \`0 0 12px \${tab.accent}50\`,
            }}
          >
            <ChevronRight size={18} />
          </button>
        </div>`;

if (!content.includes('display: \'flex\', alignItems: \'center\', justifyContent: \'space-between\'')) {
  console.error('Target not found!');
  process.exit(1);
}

content = content.replace(
  `          display: 'flex', alignItems: 'center', justifyContent: 'space-between',`,
  `          position: 'relative',\n          display: 'flex', alignItems: 'center', justifyContent: 'center',\n          minHeight: 90,`
);

// Replace prev arrow (absolute left)
content = content.replace(
  `              transition: 'all 0.2s', flexShrink: 0,\n            }}\n          >\n            <ChevronLeft size={18} />`,
  `              position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',\n              transition: 'all 0.2s',\n            }}\n          >\n            <ChevronLeft size={18} />`
);

// Replace center div (remove flex: 1 and padding)
content = content.replace(
  `          <div style={{ textAlign: 'center', flex: 1, padding: '0 12px' }}>`,
  `          <div style={{ textAlign: 'center' }}>`
);

// Fix padding to give room for arrows
content = content.replace(
  `          padding: '16px 20px',`,
  `          padding: '20px 60px',`
);

// Replace next arrow (absolute right)
content = content.replace(
  `              transition: 'all 0.2s', flexShrink: 0,\n            }}\n          >\n            <ChevronRight size={18} />`,
  `              position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',\n              transition: 'all 0.2s',\n            }}\n          >\n            <ChevronRight size={18} />`
);

fs.writeFileSync(file, content);
console.log('Done - arrows pinned to corners, title centered.');
