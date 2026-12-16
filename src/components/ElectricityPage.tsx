import { useEffect, useState } from 'react'
import './ElectricityPage.css'
import './SummaryBar.css'
import { Footer } from './Footer.tsx'

const stages = [
  {
    title: 'Water flows to the turbine',
    detail:
      'Water held behind a dam or diverted from a river travels through an intake and penstock toward the turbine.',
    note: 'The available head and water flow affect how much mechanical power the plant can capture.',
  },
  {
    title: 'Water turns the turbine',
    detail:
      'Water pressure and flow push the turbine blades, turning a shaft. The turbine converts the water’s energy into mechanical rotation.',
    note: 'The turbine does not make electricity by itself; it drives the generator.',
  },
  {
    title: 'The generator makes electricity',
    detail:
      'The turbine shaft spins a generator. Electromagnetic induction converts that rotation into alternating current (AC).',
    note: 'A powerhouse usually has controls and protection equipment alongside the turbine and generator.',
  },
  {
    title: 'Voltage is stepped up',
    detail:
      'A transformer raises the generator output voltage before bulk transmission. For roughly the same power, higher voltage means lower current and lower resistive line losses.',
    note: 'Transformers change voltage; they do not create energy.',
  },
  {
    title: 'Transmission moves bulk power',
    detail:
      'High-voltage lines carry electricity over long distances between generating stations and the places where it is needed.',
    note: 'The interconnected grid lets supply from many generators serve demand across regions.',
  },
  {
    title: 'Substations step voltage down',
    detail:
      'At a substation, transformers lower voltage for regional and local networks. Switchgear and protection equipment help operators control and isolate parts of the grid.',
    note: 'A substation is a controlled facility, not a place to enter or approach casually.',
  },
  {
    title: 'Distribution brings power home',
    detail:
      'Local distribution lines and a service transformer deliver a suitable supply to buildings. A meter records use; the home distribution board routes circuits through protective devices.',
    note: 'House wiring and repairs should be handled by a qualified electrician.',
  },
]

const sections = [
  ['journey', 'The electricity journey'],
  ['plant', 'Inside a hydropower plant'],
  ['project', 'From project to grid'],
  ['grid', 'How the grid works'],
  ['trade', 'Nepal-India power trade'],
  ['home', 'At home'],
  ['glossary', 'Quick glossary'],
] as const

/** A visual guide to the electricity journey, at #electricity. */
export default function ElectricityPage({ slug }: { slug: string }) {
  const [activeStage, setActiveStage] = useState(0)

  useEffect(() => {
    document.title = 'Electricity Learning Guide · HydroTreeMap'
    return () => { document.title = 'HydroTreeMap' }
  }, [])

  useEffect(() => {
    if (slug) document.getElementById(slug)?.scrollIntoView()
  }, [slug])

  return (
    <div className="learn-page">
      <header className="summary">
        <div className="brand">
          <h1>Electricity Learning Guide</h1>
          <p>Hydropower, the grid, and the journey to your home</p>
        </div>
        <nav className="header-actions" aria-label="Explore more">
          <a className="header-link header-link-secondary" href="#atlas">River Basin Atlas</a>
          <a className="header-link" href="#">← Back to project map</a>
        </nav>
      </header>

      <div className="learn-layout">
        <nav className="learn-nav" aria-label="Guide contents">
          <p className="learn-nav-title">In this guide</p>
          {sections.map(([id, label]) => (
            <a key={id} href={`#electricity/${id}`} aria-current={slug === id ? 'location' : undefined}>
              {label}
            </a>
          ))}
          <a className="learn-nav-safety" href="#electricity/safety">Electrical safety</a>
        </nav>

        <main className="learn-main">
          <section className="learn-hero" aria-labelledby="learn-title">
            <p className="learn-eyebrow">A visual introduction</p>
            <h2 id="learn-title">From flowing water to a light at home</h2>
            <p>
              Follow the energy: water turns a turbine, a generator makes electricity, and the
              grid carries it through transformers and lines to homes, schools, and businesses.
            </p>
            <a className="learn-hero-link" href="#electricity/journey">Trace the journey <span aria-hidden="true">↓</span></a>
          </section>

          <section className="learn-section" id="journey" aria-labelledby="journey-title">
            <div className="learn-section-heading">
              <span className="learn-kicker">01 · follow the flow</span>
              <h2 id="journey-title">The electricity journey</h2>
              <p>Choose a numbered stage to see what happens. This is a simplified sketch, not to scale.</p>
            </div>

            <figure className="journey-sketch">
              <svg viewBox="0 0 1200 360" role="img" aria-labelledby="sketch-title sketch-desc">
                <title id="sketch-title">Sketch of hydropower electricity delivery</title>
                <desc id="sketch-desc">
                  Water flows from a reservoir through a penstock to a turbine. A generator sends
                  electricity through a step-up transformer, transmission towers, a substation,
                  local distribution lines, and a service transformer to a home.
                </desc>
                <defs>
                  <marker id="water-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                    <path d="M0 0 10 5 0 10" fill="none" stroke="#1688a5" strokeWidth="1.8" />
                  </marker>
                  <marker id="power-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                    <path d="M0 0 10 5 0 10" fill="none" stroke="#d43f00" strokeWidth="1.8" />
                  </marker>
                </defs>
                <path className="sketch-ground" d="M16 292 Q170 286 295 296 T570 292 T830 295 T1180 291" />

                <g className={`sketch-stage${activeStage === 0 ? ' is-active' : ''}`}>
                  <path className="sketch-mountain" d="M20 155 82 78 124 126 176 64 232 147" />
                  <path className="sketch-water" d="M27 166 Q95 154 158 166 T228 164 L228 197 28 197Z" />
                  <path className="sketch-water-line" d="M35 177 Q97 167 158 178 T218 176" />
                  <path className="sketch-dam" d="M222 151 247 151 260 271 236 271Z" />
                  <path className="sketch-water-line" d="M248 188 306 251" markerEnd="url(#water-arrow)" />
                  <circle className="sketch-number" cx="105" cy="224" r="17" />
                  <text className="sketch-number-text" x="105" y="230">1</text>
                  <text className="sketch-label" x="128" y="340">Reservoir + intake</text>
                </g>

                <g className={`sketch-stage${activeStage === 1 ? ' is-active' : ''}`}>
                  <rect className="sketch-building" x="280" y="245" width="93" height="48" rx="4" />
                  <path className="sketch-roof" d="M272 246 326 215 381 246" />
                  <circle className="sketch-machine" cx="325" cy="266" r="14" />
                  <path className="sketch-machine-line" d="M325 252v28m-14-14h28m-24-10 20 20m0-20-20 20" />
                  <path className="sketch-tailrace" d="M326 293 Q351 306 382 296" />
                  <circle className="sketch-number" cx="327" cy="188" r="17" />
                  <text className="sketch-number-text" x="327" y="194">2</text>
                  <text className="sketch-label" x="326" y="340">Turbine</text>
                </g>

                <g className={`sketch-stage${activeStage === 2 ? ' is-active' : ''}`}>
                  <rect className="sketch-machine-box" x="406" y="235" width="75" height="56" rx="8" />
                  <circle className="sketch-machine" cx="444" cy="263" r="18" />
                  <path className="sketch-machine-line" d="M444 245v36m-18-18h36m-31-13 26 26m0-26-26 26" />
                  <path className="sketch-wire" d="M373 263h32" markerEnd="url(#power-arrow)" />
                  <circle className="sketch-number" cx="444" cy="203" r="17" />
                  <text className="sketch-number-text" x="444" y="209">3</text>
                  <text className="sketch-label" x="444" y="340">Generator</text>
                </g>

                <g className={`sketch-stage${activeStage === 3 ? ' is-active' : ''}`}>
                  <path className="sketch-wire" d="M482 263h38" markerEnd="url(#power-arrow)" />
                  <rect className="sketch-transformer" x="523" y="229" width="62" height="68" rx="9" />
                  <path className="sketch-coil" d="M543 244c-15 0-15 15 0 15s15 15 0 15-15 15 0 15m20-45c15 0 15 15 0 15s-15 15 0 15 15 15 0 15" />
                  <circle className="sketch-number" cx="554" cy="196" r="17" />
                  <text className="sketch-number-text" x="554" y="202">4</text>
                  <text className="sketch-label" x="554" y="340">Step-up transformer</text>
                </g>

                <g className={`sketch-stage${activeStage === 4 ? ' is-active' : ''}`}>
                  <path className="sketch-wire" d="M585 263 Q630 230 675 246 T760 247 T848 247" markerEnd="url(#power-arrow)" />
                  <path className="sketch-tower" d="m689 276 28-112 28 112m-45-72h34m-39 19h44m-50 20h56m-61 20h66m-51-59-19-10m54 10 19-10m-60 30-22-11m64 11 22-11m-70 31-23-11m76 11 23-11" />
                  <path className="sketch-tower" d="m785 276 24-94 24 94m-39-62h30m-34 17h38m-43 18h48m-35-35-16-9m43 9 16-9m-48 27-19-9m54 9 19-9" />
                  <circle className="sketch-number" cx="750" cy="145" r="17" />
                  <text className="sketch-number-text" x="750" y="151">5</text>
                  <text className="sketch-label" x="758" y="340">Transmission lines</text>
                </g>

                <g className={`sketch-stage${activeStage === 5 ? ' is-active' : ''}`}>
                  <path className="sketch-wire" d="M850 247h36" markerEnd="url(#power-arrow)" />
                  <path className="sketch-substation" d="M888 272v-45h91v45m-78-7v-24h20v24m14 0v-24h20v24m14 0v-24h11v24" />
                  <path className="sketch-bus" d="M899 219h66m-55-8v8m22-13v13m21-8v8" />
                  <circle className="sketch-number" cx="934" cy="179" r="17" />
                  <text className="sketch-number-text" x="934" y="185">6</text>
                  <text className="sketch-label" x="934" y="340">Substation</text>
                </g>

                <g className={`sketch-stage${activeStage === 6 ? ' is-active' : ''}`}>
                  <path className="sketch-wire sketch-wire-local" d="M979 247h45v-61h45" markerEnd="url(#power-arrow)" />
                  <path className="sketch-pole" d="M1024 245v-80m-16 12h32m-26 0 10 10 10-10" />
                  <rect className="sketch-transformer" x="1013" y="179" width="22" height="20" rx="4" />
                  <path className="sketch-house" d="m1080 232 47-42 47 42v57h-94z" />
                  <path className="sketch-house-line" d="M1114 289v-31h26v31m-40-39h12m37 0h12" />
                  <circle className="sketch-number" cx="1127" cy="167" r="17" />
                  <text className="sketch-number-text" x="1127" y="173">7</text>
                  <text className="sketch-label" x="1118" y="340">Local grid + home</text>
                </g>
              </svg>
              <figcaption>
                Water energy becomes mechanical energy, then electrical energy. Local networks
                deliver it to customers. The drawing is conceptual and not to scale.
              </figcaption>
            </figure>

            <div className="journey-controls" role="group" aria-label="Electricity journey stages">
              {stages.map((stage, index) => (
                <button
                  className="journey-step"
                  key={stage.title}
                  type="button"
                  aria-pressed={activeStage === index}
                  onClick={() => setActiveStage(index)}
                >
                  <span>{index + 1}</span>
                  {stage.title}
                </button>
              ))}
            </div>
            <article className="stage-detail" aria-live="polite">
              <div>
                <span className="learn-kicker">Stage {activeStage + 1} of {stages.length}</span>
                <h3>{stages[activeStage].title}</h3>
              </div>
              <p>{stages[activeStage].detail}</p>
              <p className="stage-note">{stages[activeStage].note}</p>
            </article>
          </section>

          <section className="learn-section" id="plant" aria-labelledby="plant-title">
            <div className="learn-section-heading">
              <span className="learn-kicker">02 · inside the plant</span>
              <h2 id="plant-title">How hydropower makes electricity</h2>
              <p>A hydropower station converts the energy of moving or falling water into electrical energy.</p>
            </div>
            <div className="lesson-grid lesson-grid-three">
              <article className="lesson-card">
                <span className="lesson-icon" aria-hidden="true">01</span>
                <h3>Capture and guide water</h3>
                <p>An intake directs water to a channel, forebay, or penstock. The height difference is called the head.</p>
              </article>
              <article className="lesson-card">
                <span className="lesson-icon" aria-hidden="true">02</span>
                <h3>Turn the turbine</h3>
                <p>Water pressure and flow spin turbine blades. The rotating shaft carries mechanical energy to the generator.</p>
              </article>
              <article className="lesson-card">
                <span className="lesson-icon" aria-hidden="true">03</span>
                <h3>Generate and return</h3>
                <p>The generator produces AC electricity. After passing through the turbine, water returns to the river downstream.</p>
              </article>
            </div>
            <div className="plant-types">
              <h3>Different ways to use water</h3>
              <div className="lesson-grid lesson-grid-four">
                <p><strong>Run-of-river:</strong> uses river flow, often with limited storage; output can vary with seasons and river conditions.</p>
                <p><strong>Peaking run-of-river:</strong> a small pond can shift some generation toward higher-demand hours, within operating limits.</p>
                <p><strong>Storage:</strong> a reservoir stores water so generation can be scheduled, within operating and environmental limits.</p>
                <p><strong>Pumped storage:</strong> moves water uphill using electricity when demand is low, then generates when it is released. It stores energy; it is not a net source of energy.</p>
              </div>
              <p className="plant-extra">
                Several plants on one river can form a <strong>cascade</strong>. A diversion can route water through a tunnel to another location; the exact scheme depends on the river and approvals.
              </p>
            </div>
            <aside className="formula-card">
              <span className="learn-kicker">A first-pass power estimate</span>
              <p className="formula"><code>P (kW) ≈ 9.81 × Q × H<sub>net</sub> × η</code></p>
              <p><strong>Q</strong> is water flow in m³/s, <strong>Hnet</strong> is net head in metres, and <strong>η</strong> is overall efficiency. For example, 20 m³/s, 100 m, and 0.88 gives about 17.3 MW.</p>
              <p className="formula-caveat">This simplified estimate is not a project design or energy forecast; real output depends on hydrology, equipment, losses, environmental flows, and operating conditions.</p>
            </aside>
            <div className="turbine-note">
              <strong>Turbines follow the site:</strong> Pelton, Francis, Kaplan, and cross-flow designs suit different combinations of head and flow. The names are a starting point, not a substitute for engineering selection.
            </div>
          </section>

          <section className="learn-section" id="project" aria-labelledby="project-title">
            <div className="learn-section-heading">
              <span className="learn-kicker">03 · project development</span>
              <h2 id="project-title">From a river site to grid-connected power</h2>
              <p>A hydropower project passes through technical, environmental, commercial, and grid-connection decisions. The exact sequence depends on current law and the project.</p>
            </div>
            <ol className="project-stages">
              <li><strong>Screen the site</strong><span>Review river flow, head, access, land, communities, and nearby grid connection options.</span></li>
              <li><strong>Study the river reach</strong><span>A survey licence allows study under its terms; it is not permission to build or sell electricity.</span></li>
              <li><strong>Assess feasibility</strong><span>Develop hydrology, geology, design, cost, environmental review, and community plans.</span></li>
              <li><strong>Plan the grid connection</strong><span>Work with the utility on connection point, capacity, evacuation line, metering, and commercial agreements.</span></li>
              <li><strong>Secure approvals and finance</strong><span>Project licences, environmental permissions, contracts, financing, and construction plans must align.</span></li>
              <li><strong>Build and test</strong><span>Complete the powerhouse and line, then test protection, meters, and synchronization with the grid.</span></li>
              <li><strong>Reach commercial operation</strong><span>After required commissioning and approvals, the project declares its commercial operation date (COD) and follows its contracts and dispatch instructions.</span></li>
            </ol>
            <p className="project-caveat">This is a learning overview, not a permit checklist. Confirm current requirements with DoED, NEA, environmental authorities, and the relevant regulator.</p>
          </section>

          <section className="learn-section" id="grid" aria-labelledby="grid-title">
            <div className="learn-section-heading">
              <span className="learn-kicker">04 · the power grid</span>
              <h2 id="grid-title">A network of generators, lines, and substations</h2>
              <p>The grid connects many generators to many users. Power does not travel from one named plant to one particular house along a dedicated wire.</p>
            </div>
            <div className="grid-steps">
              <article><h3>Generation</h3><p>Hydro, solar, wind, and other stations feed electricity into the system.</p></article>
              <article><h3>Transmission</h3><p>High-voltage lines move large amounts of power over long distances with lower current and reduced resistive losses.</p></article>
              <article><h3>Substations</h3><p>Transformers change voltage between network levels; switches and protective equipment help manage the grid.</p></article>
              <article><h3>Distribution</h3><p>Local feeders and smaller transformers bring electricity to streets, buildings, and service connections.</p></article>
            </div>
            <aside className="learning-callout">
              <strong>Why raise the voltage?</strong>
              <p>For a given amount of power, transmitting at higher voltage allows lower current. Lower current means less energy is lost as heat in the wires.</p>
            </aside>
            <div className="voltage-ladder">
              <div className="voltage-heading">
                <span className="learn-kicker">Nepal examples from the supplied manual</span>
                <h3>An illustrative voltage ladder</h3>
                <p>Voltage is stepped up for bulk transmission, then down as electricity moves toward customers.</p>
              </div>
              <ol>
                <li><strong>6.6-11 kV</strong><span>Example generator output</span></li>
                <li><strong>33-132 kV</strong><span>Example plant connection lines</span></li>
                <li><strong>132-400 kV</strong><span>Transmission backbone examples</span></li>
                <li><strong>11-33 kV</strong><span>Local distribution examples</span></li>
                <li><strong>About 0.4 kV</strong><span>Low-voltage supply near homes</span></li>
              </ol>
              <p className="voltage-caveat">These are illustrative levels, not a specification for every plant or connection. The actual voltage and capacity depend on the approved interconnection and current network.</p>
            </div>
            <div className="seasonal-note">
              <div>
                <span className="learn-kicker">A seasonal pattern</span>
                <h3>River flow and electricity demand do not always line up</h3>
              </div>
              <p>Run-of-river plants may have more water-driven generation during wet months, while Nepal can face tighter supply in the dry season. Storage, demand, transmission capacity, and trade arrangements all affect what can be delivered.</p>
            </div>
          </section>

          <section className="learn-section" id="trade" aria-labelledby="trade-title">
            <div className="learn-section-heading">
              <span className="learn-kicker">05 · cross-border electricity</span>
              <h2 id="trade-title">Nepal-India power trade, simply explained</h2>
              <p>Cross-border trade is a scheduled and measured transaction over connected grids, subject to contracts, approvals, and available transmission capacity.</p>
            </div>
            <figure className="trade-route" aria-labelledby="trade-route-title">
              <figcaption id="trade-route-title">One simplified export route described in the manual</figcaption>
              <ol>
                <li><span>1</span><strong>Nepal generator</strong><small>An IPP or NEA plant produces energy for the interconnected system.</small></li>
                <li><span>2</span><strong>NEA and NLDC</strong><small>NEA handles utility and trading arrangements; NLDC coordinates schedules and domestic system needs.</small></li>
                <li><span>3</span><strong>Border connection</strong><small>The manual uses the 400 kV Dhalkebar-Muzaffarpur corridor as an example; actual transfer capability varies.</small></li>
                <li><span>4</span><strong>Indian grid and buyer</strong><small>An approved route schedules and meters delivery to an Indian buyer; some arrangements use India as transit toward Bangladesh.</small></li>
              </ol>
              <p>Power can also flow into Nepal when imports are scheduled. This diagram is conceptual, not a live map or a guarantee of available capacity.</p>
            </figure>

            <h3 className="trade-process-title">What a trade needs</h3>
            <div className="trade-process">
              <article><span>01</span><h4>Permission and contract</h4><p>Identify the seller, buyer, approved route, and commercial terms.</p></article>
              <article><span>02</span><h4>Available capacity</h4><p>Operators confirm transfer capability and arrange schedules across the connected systems.</p></article>
              <article><span>03</span><h4>Measure delivery</h4><p>Meter readings at the agreed delivery point establish actual energy flows.</p></article>
              <article><span>04</span><h4>Settle the account</h4><p>Invoices and any scheduled-versus-actual adjustments follow the contract and current market rules.</p></article>
            </div>
            <div className="trade-basics">
              <article>
                <h3>Trading routes</h3>
                <p>The manual describes domestic power-purchase agreements, bilateral exports, approved day-ahead sales through IEX, imports, and tripartite sales through India. Which routes are available depends on current approvals and market rules.</p>
              </article>
              <article>
                <h3>15-minute blocks</h3>
                <p>A day contains 96 quarter-hour intervals. A scheduled 10 MW for one 15-minute block represents 2.5 MWh of energy. Exchange access, schedules, and settlement rules can change.</p>
              </article>
              <article>
                <h3>ATC and netback</h3>
                <p>Available Transfer Capability (ATC) is the transmission capacity still available for additional trades. Netback is what remains after applicable transmission, trading, and other charges.</p>
              </article>
            </div>
            <aside className="learning-callout trade-caveat">
              <strong>Check before relying on a trading detail</strong>
              <p>Line status, transfer capacity, export permissions, exchange eligibility, prices, charges, and settlement procedures are time-sensitive. The supplied manual marks these as items to verify; use current NEA, DoED, ERC, CEA, Grid-India, CERC, or exchange notices for decisions.</p>
            </aside>
          </section>

          <section className="learn-section" id="home" aria-labelledby="home-title">
            <div className="learn-section-heading">
              <span className="learn-kicker">06 · at the building</span>
              <h2 id="home-title">From the street to a socket</h2>
              <p>Once local distribution reaches a building, the service connection and internal circuits make electricity available to lights and appliances.</p>
            </div>
            <ol className="home-sequence">
              <li><strong>Service transformer</strong><span>Steps distribution voltage down to the supply used by customers.</span></li>
              <li><strong>Service connection and meter</strong><span>Connects the building to the network and records energy use.</span></li>
              <li><strong>Distribution board</strong><span>Routes supply to circuits; breakers and other protective devices help disconnect faults.</span></li>
              <li><strong>Appliances</strong><span>Use electrical energy and convert it into light, heat, motion, sound, or computing.</span></li>
            </ol>
          </section>

          <section className="learn-section" id="glossary" aria-labelledby="glossary-title">
            <div className="learn-section-heading">
              <span className="learn-kicker">07 · useful words</span>
              <h2 id="glossary-title">Quick glossary</h2>
            </div>
            <dl className="glossary">
              <div><dt>Power (kW, MW)</dt><dd>The rate electricity is being produced or used. 1 MW = 1,000 kW.</dd></div>
              <div><dt>Energy (kWh, MWh)</dt><dd>Power used over time. A 1 kW appliance running for one hour uses 1 kWh.</dd></div>
              <div><dt>AC</dt><dd>Alternating current changes direction periodically; it is used by public electricity grids.</dd></div>
              <div><dt>Transformer</dt><dd>Equipment that raises or lowers AC voltage between parts of the network.</dd></div>
              <div><dt>Feeder</dt><dd>A distribution line that carries power from a substation toward local customers.</dd></div>
              <div><dt>Load</dt><dd>The electricity demand from customers and equipment connected to the system.</dd></div>
              <div><dt>Frequency</dt><dd>AC cycles per second. The supplied manual describes Nepal and India’s interconnected grid around a 50 Hz target.</dd></div>
              <div><dt>ATC</dt><dd>Available Transfer Capability: the transfer capacity remaining for new use after existing commitments and operating margins.</dd></div>
              <div><dt>NLDC</dt><dd>Nepal Load Dispatch Center; coordinates schedules and real-time operation of Nepal’s power system.</dd></div>
              <div><dt>PPA</dt><dd>Power Purchase Agreement: a contract that sets terms for buying and selling electricity.</dd></div>
              <div><dt>COD</dt><dd>Commercial Operation Date: the contract-defined milestone when commercial operation begins.</dd></div>
              <div><dt>Deviation / DSM</dt><dd>A difference between scheduled and actual energy; settlement follows the applicable rules and contract.</dd></div>
              <div><dt>NVVN</dt><dd>An Indian trading and nodal-agency name cited in the supplied manual for Nepal trade routes; the applicable route and role must be checked against current approvals.</dd></div>
            </dl>
          </section>

          <section className="learn-section safety-section" id="safety" aria-labelledby="safety-title">
            <span className="learn-kicker">Safety first</span>
            <h2 id="safety-title">Electricity can injure or kill</h2>
            <ul>
              <li>Never touch a fallen wire or anything it is touching. Keep away and report it to the electricity utility or emergency services.</li>
              <li>Do not climb poles, enter substations, or fly kites and drones near power lines.</li>
              <li>Do not open electrical equipment or attempt wiring repairs. Use a qualified electrician.</li>
            </ul>
            <p>This guide is for learning only; it is not a wiring, operating, or maintenance manual.</p>
          </section>

          <p className="learn-sources">
            Further reading: <a href="https://www.eia.gov/energyexplained/hydropower/" target="_blank" rel="noreferrer">U.S. Energy Information Administration: Hydropower</a>
            {' · '}<a href="https://www.nea.org.np/" target="_blank" rel="noreferrer">Nepal Electricity Authority</a>
            {' · '}<a href="https://doed.gov.np/" target="_blank" rel="noreferrer">Department of Electricity Development</a>
            {' · '}<a href="https://grid-india.in/" target="_blank" rel="noreferrer">Grid-India</a>
          </p>
          <p className="manual-attribution">
            Nepal-specific project, grid, and trading context is paraphrased from the user-provided
            <cite> Nepal Hydro Grid India Trading Sketch Manual</cite>. Its line status, transfer
            capacity, prices, fees, and market procedures are time-sensitive and are not presented
            here as current operating data.
          </p>
        </main>
      </div>
      <Footer />
    </div>
  )
}
