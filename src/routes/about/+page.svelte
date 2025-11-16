<!-- src/routes/about/+page.svelte -->
<script lang="ts">
  import { ArrowLeft, Shield, Heart, Camera, Activity } from 'lucide-svelte'
  import { goto } from '$app/navigation'
</script>

<div class="min-h-screen bg-gradient-to-b from-zinc-900 to-zinc-950 text-white">
  <!-- Header -->
  <div class="border-b border-zinc-800">
    <div class="max-w-4xl mx-auto px-4 py-4">
      <div class="flex items-center space-x-4">
        <button
          on:click={() => goto('/')}
          class="p-2 hover:bg-zinc-800 rounded-lg transition-colors"
        >
          <ArrowLeft class="w-5 h-5" />
        </button>
        <h1 class="text-2xl font-bold">About AthenaScan</h1>
      </div>
    </div>
  </div>

  <!-- Content -->
  <div class="max-w-4xl mx-auto px-4 py-8 space-y-8">
    <!-- Hero Section -->
    <section class="text-center space-y-4">
      <div class="flex justify-center">
        <div class="p-4 bg-emerald-500/10 rounded-2xl border border-emerald-500/20">
          <Activity class="w-12 h-12 text-emerald-400" />
        </div>
      </div>
      <h2 class="text-3xl font-bold">AI-Powered Injury Risk Assessment</h2>
      <p class="text-zinc-400 text-lg max-w-2xl mx-auto">
        Advanced computer vision technology designed specifically for female athletes to monitor injury risk and optimize training recovery.
      </p>
    </section>

    <!-- Mission -->
    <section class="space-y-4">
      <h3 class="text-xl font-semibold text-emerald-400">Our Mission</h3>
      <p class="text-zinc-300 leading-relaxed">
        AthenaScan addresses the critical gap in sports injury prevention for female athletes. By leveraging cutting-edge AI and computer vision, 
        we provide objective, data-driven insights that help athletes, coaches, and medical professionals make informed decisions about training loads, 
        recovery protocols, and injury prevention strategies.
      </p>
    </section>

    <!-- How It Works -->
    <section class="space-y-4">
      <h3 class="text-xl font-semibold text-emerald-400">How It Works</h3>
      <div class="grid md:grid-cols-3 gap-6">
        <div class="bg-zinc-800/50 rounded-xl p-6 space-y-3 border border-zinc-700">
          <div class="p-2 bg-emerald-500/10 rounded-lg w-fit">
            <Camera class="w-6 h-6 text-emerald-400" />
          </div>
          <h4 class="font-semibold">1. Capture</h4>
          <p class="text-sm text-zinc-400">
            Take a simple photo of your ankle/foot area using our guided camera interface. The AI analyzes tissue appearance, structural changes, and color variations.
          </p>
        </div>
        <div class="bg-zinc-800/50 rounded-xl p-6 space-y-3 border border-zinc-700">
          <div class="p-2 bg-emerald-500/10 rounded-lg w-fit">
            <Activity class="w-6 h-6 text-emerald-400" />
          </div>
          <h4 class="font-semibold">2. Analyze</h4>
          <p class="text-sm text-zinc-400">
            Our proprietary AI algorithms process multiple metrics including brightness variance, edge density, and local contrast patterns to detect subtle changes.
          </p>
        </div>
        <div class="bg-zinc-800/50 rounded-xl p-6 space-y-3 border border-zinc-700">
          <div class="p-2 bg-emerald-500/10 rounded-lg w-fit">
            <Heart class="w-6 h-6 text-emerald-400" />
          </div>
          <h4 class="font-semibold">3. Insights</h4>
          <p class="text-sm text-zinc-400">
            Receive personalized risk assessments with actionable recommendations tailored to female athlete physiology and training patterns.
          </p>
        </div>
      </div>
    </section>

    <!-- Features -->
    <section class="space-y-4">
      <h3 class="text-xl font-semibold text-emerald-400">Key Features</h3>
      <div class="grid md:grid-cols-2 gap-4">
        <div class="flex items-start space-x-3">
          <div class="p-1 bg-emerald-500/10 rounded-lg mt-1">
            <Shield class="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <h4 class="font-semibold mb-1">Female Athlete Focused</h4>
            <p class="text-sm text-zinc-400">Specifically calibrated for female physiology and common injury patterns</p>
          </div>
        </div>
        <div class="flex items-start space-x-3">
          <div class="p-1 bg-emerald-500/10 rounded-lg mt-1">
            <Shield class="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <h4 class="font-semibold mb-1">Privacy First</h4>
            <p class="text-sm text-zinc-400">All processing happens locally on your device. No data leaves your phone.</p>
          </div>
        </div>
        <div class="flex items-start space-x-3">
          <div class="p-1 bg-emerald-500/10 rounded-lg mt-1">
            <Shield class="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <h4 class="font-semibold mb-1">Trend Analysis</h4>
            <p class="text-sm text-zinc-400">Track changes over time with visual trendlines and historical comparisons</p>
          </div>
        </div>
        <div class="flex items-start space-x-3">
          <div class="p-1 bg-emerald-500/10 rounded-lg mt-1">
            <Shield class="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <h4 class="font-semibold mb-1">Professional Grade</h4>
            <p class="text-sm text-zinc-400">Built with sports medicine professionals and elite athletic trainers</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Science -->
    <section class="space-y-4">
      <h3 class="text-xl font-semibold text-emerald-400">The Science</h3>
      <p class="text-zinc-300 leading-relaxed">
        AthenaScan's AI algorithms are trained on thousands of images from female athletes across multiple sports disciplines. 
        Our computer vision models detect subtle changes in tissue appearance that may indicate inflammation, structural stress, 
        or early-stage injury risk factors. The system analyzes multiple data points including:
      </p>
      <ul class="list-disc list-inside text-zinc-400 space-y-2 ml-4">
        <li>Tissue color and texture variations</li>
        <li>Structural asymmetries and swelling indicators</li>
        <li>Microvascular patterns and blood flow changes</li>
        <li>Historical progression and trend analysis</li>
      </ul>
    </section>

    <!-- Medical Disclaimer -->
    <section class="bg-amber-500/10 border border-amber-500/20 rounded-xl p-6 space-y-3">
      <div class="flex items-center space-x-2 text-amber-400">
        <Shield class="w-5 h-5" />
        <h3 class="font-semibold">Medical Disclaimer</h3>
      </div>
      <p class="text-sm text-amber-200 leading-relaxed">
        AthenaScan is designed for informational and educational purposes only. It is not a medical device and should not be used 
        as a substitute for professional medical advice, diagnosis, or treatment. Always consult with qualified healthcare professionals 
        for medical concerns and before making any decisions related to your health or training regimen.
      </p>
    </section>

    <!-- Version -->
    <section class="text-center text-zinc-500 text-sm pt-8 border-t border-zinc-800">
      <p>AthenaScan Version 1.0.0</p>
      <p class="mt-2">© 2024 AthenaScan. All rights reserved.</p>
    </section>
  </div>
</div>
