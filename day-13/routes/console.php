<?php

use Illuminate\Support\Facades\Schedule;
use Illuminate\Support\Facades\Artisan;

Artisan::command('tasks:health', function () {
    $this->info('Laravel task console routes loaded.');
})->purpose('Verify Artisan console configuration');
