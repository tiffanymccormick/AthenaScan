<script lang="ts">
  import { Home, Activity, TrendingUp, Calendar } from 'lucide-svelte'
  import { page } from '$app/stores'
  import { goto } from '$app/navigation'
  import { browser } from '$app/environment'

  const isActive = (path: string, pathname: string) => {
    if (path === '/') return pathname === '/'
    return pathname.startsWith(path)
  }

  const navTo = (path: string) => {
    if (browser) {
      goto(path)
    }
  }
</script>

<nav class="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 shadow-2xl z-50">
  <div class="max-w-2xl mx-auto px-4 py-2">
    <div class="grid grid-cols-4 gap-1">
      {#if $page}
        <!-- Home -->
        <button
          type="button"
          class={`flex flex-col items-center justify-center py-2 px-3 rounded-lg transition-colors ${
            isActive('/', $page.url.pathname)
              ? 'text-emerald-600 bg-emerald-50'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
          on:click={() => navTo('/')}
        >
          <Home class="w-6 h-6 mb-1" />
          <span class="text-[10px] font-semibold">Home</span>
        </button>

        <!-- Capture -->
        <button
          type="button"
          class={`flex flex-col items-center justify-center py-2 px-3 rounded-lg transition-colors ${
            isActive('/capture', $page.url.pathname)
              ? 'text-emerald-600 bg-emerald-50'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
          on:click={() => navTo('/capture')}
        >
          <Activity class="w-6 h-6 mb-1" />
          <span class="text-[10px] font-semibold">Scan</span>
        </button>

        <!-- Results -->
        <button
          type="button"
          class={`flex flex-col items-center justify-center py-2 px-3 rounded-lg transition-colors ${
            isActive('/results', $page.url.pathname)
              ? 'text-emerald-600 bg-emerald-50'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
          on:click={() => navTo('/results')}
        >
          <TrendingUp class="w-6 h-6 mb-1" />
          <span class="text-[10px] font-semibold">Results</span>
        </button>

        <!-- History -->
        <button
          type="button"
          class={`flex flex-col items-center justify-center py-2 px-3 rounded-lg transition-colors ${
            isActive('/history', $page.url.pathname)
              ? 'text-emerald-600 bg-emerald-50'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
          on:click={() => navTo('/history')}
        >
          <Calendar class="w-6 h-6 mb-1" />
          <span class="text-[10px] font-semibold">History</span>
        </button>
      {/if}
    </div>
  </div>
</nav>