<script lang="ts">
	import { goto } from "$app/navigation";
	import { onMount } from "svelte";
	import { get } from "svelte/store";
	import { firstStepPath, onboardingContext } from "#lib/onboarding/steps";

	onMount(() => void goto(firstStepPath(get(onboardingContext)), { replaceState: true }));
</script>
