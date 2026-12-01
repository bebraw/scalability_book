export function renderCommitBoundaryDiagram(): string {
  return `<svg class="book-diagram commit-boundary-diagram" data-book-diagram="commit-boundary" viewBox="0 0 360 242" role="img" aria-labelledby="commit-boundary-title commit-boundary-description">
  <title id="commit-boundary-title">A start-work request commits before the response is lost</title>
  <desc id="commit-boundary-description">Read down the three lifelines. The browser sends POST start(K) to the application API, which authorizes and validates the request and opens a transaction with the persistent store. The store commits the state change, event, and result for K together and confirms the commit to the API. The success reply is lost on its way back to the browser. The browser times out with the outcome unknown.</desc>
  <g class="commit-boundary-roles">
    <text x="6" y="21">Action</text>
    <g text-anchor="middle">
      <text x="200" y="21">Browser</text>
      <text x="267" y="21">API</text>
      <text x="332" y="21">Store</text>
    </g>
  </g>
  <path class="commit-boundary-rule" d="M5 32 H355"></path>
  <path class="commit-boundary-lifelines" d="M200 37 V222 M267 37 V196 M332 37 V165"></path>

  <g class="commit-boundary-actions">
    <text x="6" y="56">POST start(K)</text>
    <path class="commit-boundary-message" d="M200 51 H266 M260 46 l6 5 -6 5"></path>
    <text x="6" y="83">Authorize and validate</text>
    <circle class="commit-boundary-event" cx="267" cy="78" r="4"></circle>
    <text x="6" y="110">Begin transaction</text>
    <path class="commit-boundary-message" d="M267 105 H331 M325 100 l6 5 -6 5"></path>
    <text x="6" y="135">Commit state, event,</text>
    <text x="6" y="152">and result for K</text>
    <rect class="commit-boundary-event" x="327" y="132" width="10" height="10" rx="1"></rect>
    <text x="6" y="171">Confirm commit</text>
    <path class="commit-boundary-message" d="M332 166 H268 M274 161 l-6 5 6 5"></path>
    <text x="6" y="200">Success reply lost</text>
    <path class="commit-boundary-interrupted" d="M267 195 H227"></path>
    <path class="commit-boundary-cross" d="M216 190 l10 10 M226 190 l-10 10"></path>
    <text x="6" y="229">Timeout</text>
    <circle class="commit-boundary-timeout" cx="200" cy="224" r="5"></circle>
  </g>
</svg>`;
}
